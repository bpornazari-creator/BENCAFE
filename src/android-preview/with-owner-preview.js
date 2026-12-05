const fs = require('node:fs/promises');
const path = require('node:path');
const { gunzipSync } = require('node:zlib');
const { withDangerousMod, withMainActivity } = require('expo/config-plugins');

module.exports = config => {
  config = withMainActivity(config, mod => {
    const packageLine = mod.modResults.contents.match(/^package .+$/m)?.[0];
    if (!packageLine || mod.modResults.language !== 'kt') {
      throw new Error('The BenCafe preview expects a Kotlin MainActivity.');
    }
    mod.modResults.contents = packageLine + '\n\n' + activity;
    return mod;
  });

  return withDangerousMod(config, ['android', async mod => {
    const destination = path.join(mod.modRequest.platformProjectRoot, 'app/src/main/assets');
    await fs.mkdir(destination, { recursive: true });
    const compressed = await fs.readFile(path.join(__dirname, 'index.html.gz'));
    await fs.writeFile(path.join(destination, 'bencafe.html'), gunzipSync(compressed));
    return mod;
  }]);
};

const activity = String.raw`
import android.app.Activity
import android.content.Intent
import android.net.Uri
import android.os.Bundle
import android.webkit.JavascriptInterface
import android.webkit.ValueCallback
import android.webkit.WebChromeClient
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient

class MainActivity : Activity() {
  private val preview = "https://appassets.androidplatform.net/bencafe/"
  private var imageResult: ValueCallback<Array<Uri>>? = null

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    val page = WebView(this)
    page.settings.javaScriptEnabled = true
    page.settings.domStorageEnabled = true
    page.settings.allowFileAccess = false
    page.settings.allowContentAccess = false
    page.addJavascriptInterface(ScenarioShare(), "BenCafeAndroid")
    page.webViewClient = object : WebViewClient() {
      override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse {
        if (request.url.toString() == preview) {
          return WebResourceResponse("text/html", "UTF-8", assets.open("bencafe.html"))
        }
        return WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", emptyMap(), null)
      }

      override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
        val url = request.url
        if (url.toString() == preview) return false
        if (request.isForMainFrame && url.scheme in setOf("https", "tel", "mailto")) {
          runCatching { startActivity(Intent(Intent.ACTION_VIEW, url)) }
        }
        return true
      }
    }
    page.webChromeClient = object : WebChromeClient() {
      override fun onShowFileChooser(view: WebView, callback: ValueCallback<Array<Uri>>, params: FileChooserParams): Boolean {
        imageResult?.onReceiveValue(null)
        imageResult = callback
        val picker = Intent(Intent.ACTION_OPEN_DOCUMENT).apply {
          addCategory(Intent.CATEGORY_OPENABLE)
          type = "image/*"
        }
        runCatching { startActivityForResult(picker, 100) }.onFailure {
          imageResult?.onReceiveValue(null)
          imageResult = null
        }
        return true
      }
    }
    setContentView(page)
    page.loadUrl(preview)
  }

  override fun onActivityResult(requestCode: Int, resultCode: Int, data: Intent?) {
    super.onActivityResult(requestCode, resultCode, data)
    if (requestCode != 100) return
    imageResult?.onReceiveValue(if (resultCode == RESULT_OK) data?.data?.let { arrayOf(it) } else null)
    imageResult = null
  }

  inner class ScenarioShare {
    @JavascriptInterface
    fun share(message: String) {
      if (message.length > 200000) return
      runOnUiThread {
        val intent = Intent(Intent.ACTION_SEND).apply {
          type = "text/plain"
          putExtra(Intent.EXTRA_TEXT, message)
        }
        startActivity(Intent.createChooser(intent, null))
      }
    }
  }
}
`;

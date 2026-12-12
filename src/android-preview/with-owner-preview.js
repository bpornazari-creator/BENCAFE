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
    let html = gunzipSync(compressed).toString('utf8');
    // Keep the new game beside the existing offline games in the packaged preview.
    const gameList = '...c.games.slice(1),{id:"four-lines"';
    const gameRoute = 'e==="backgammon"||e==="four-lines"';
    if (!html.includes(gameList) || !html.includes(gameRoute)) {
      throw new Error('The BenCafe preview game menu changed. Update the roulette entry points.');
    }
    html = html.replace(gameList,
      '...c.games.slice(1),{id:"russian-roulette",title:"رولت روسی",detail:"بازی شانسی دونفره روی یک دستگاه"},{id:"four-lines"');
    html = html.replace(gameRoute, gameRoute + '||e==="russian-roulette"');
    await fs.writeFile(path.join(destination, 'bencafe.html'), html);
    await fs.cp(path.join(__dirname, 'public'), path.join(destination, 'bencafe-web'), { recursive: true });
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
  private val assetHost = "appassets.androidplatform.net"
  private val preview = "https://" + assetHost + "/bencafe/"
  private val gamePages = setOf("/games/backgammon.html", "/games/four-lines.html", "/games/russian-roulette.html")
  private val staticPath = Regex("/(?:[A-Za-z0-9_-]+/)*[A-Za-z0-9_.-]+")
  private lateinit var page: WebView
  private var imageResult: ValueCallback<Array<Uri>>? = null

  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    page = WebView(this)
    page.settings.javaScriptEnabled = true
    page.settings.domStorageEnabled = true
    page.settings.allowFileAccess = false
    page.settings.allowContentAccess = false
    page.addJavascriptInterface(ScenarioShare(), "BenCafeAndroid")
    page.webViewClient = object : WebViewClient() {
      override fun shouldInterceptRequest(view: WebView, request: WebResourceRequest): WebResourceResponse {
        val url = request.url
        val path = url.path.orEmpty()
        if (isLocal(url)) {
          if (path == "/bencafe/") {
            return WebResourceResponse("text/html", "UTF-8", assets.open("bencafe.html"))
          }
          if (staticPath.matches(path)) {
            val type = when (path.substringAfterLast('.')) {
              "html" -> "text/html"
              "mjs", "js" -> "text/javascript"
              "png" -> "image/png"
              "ttf" -> "font/ttf"
              else -> null
            }
            if (type != null) {
              val stream = runCatching { assets.open("bencafe-web" + path) }.getOrNull()
              if (stream != null) {
                val charset = if (type.startsWith("text/")) "UTF-8" else null
                return WebResourceResponse(type, charset, stream)
              }
            }
          }
        }
        return WebResourceResponse("text/plain", "UTF-8", 404, "Not Found", emptyMap(), null)
      }

      override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
        val url = request.url
        if (isLocal(url)) return url.path != "/bencafe/" && url.path !in gamePages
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

  private fun isLocal(url: Uri): Boolean =
    url.scheme == "https" && url.host == assetHost && url.port == -1

  @Suppress("DEPRECATION")
  override fun onBackPressed() {
    if (page.canGoBack()) page.goBack() else super.onBackPressed()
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

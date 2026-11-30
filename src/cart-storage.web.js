export default {
  getItemSync(key) {
    return globalThis.localStorage.getItem(key);
  },
  setItemSync(key, value) {
    globalThis.localStorage.setItem(key, value);
  },
};

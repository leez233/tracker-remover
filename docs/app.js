'use strict';
const byId = id => document.getElementById(id);
const source = byId('source'), output = byId('output'), result = byId('result');
const statusText = byId('status');
const form = document.querySelector('form');
function clean(text) {
  const match = text.match(/https?:\/\/[^\s<>"“”。，；！？、【】]+/i);
  if (!match) throw Error('请粘贴包含 http:// 或 https:// 的链接。');
  let url;
  try { url = new URL(match[0].replace(/[）。，！,;]+$/u, '')); }
  catch { throw Error('网址格式有误，请检查后重试。'); }
  if (url.username || url.password) throw Error('请先移除网址中的登录信息。');
  const host = url.hostname.replace(/\.$/, '');
  const is = domain => host === domain || host.endsWith('.' + domain);
  if (['t.co','xhslink.com','163cn.tv','bili2233.cn','b23.tv','bili22.cn','bili33.cn','bili23.cn','bili34.cn','v.douyin.com','bit.ly','tinyurl.com','url.cn','dwz.cn','sina.lt','t.cn','youtu.be','shorturl.at'].some(is)) {
    throw Error('检测到短链接。请先在浏览器中展开，再粘贴跳转后的完整网址。');
  }
  if (is('xiaohongshu.com')) {
    const token = url.searchParams.get('xsec_token');
    url.search = '';
    if (token) url.searchParams.set('xsec_token', token);
    url.searchParams.set('xsec_source', 'pc_user');
  } else if (is('weixin.qq.com')) {
    url.search = url.search.replace(/([?&])chksm(?:[=&].*)?$/, '');
  } else if (is('music.163.com')) {
    url.search = url.search.split('&')[0];
    url.hash = url.hash.split('&')[0];
  } else {
    if (host === 'x.com' || host === 'www.x.com') url.hostname = 'fixupx.com';
    url.search = '';
  }
  return url.href;
}
function resetResult() {
  result.hidden = true;
  statusText.textContent = output.value = '';
}
form.addEventListener('reset', resetResult);
source.addEventListener('input', resetResult);
form.addEventListener('submit', event => {
  event.preventDefault();
  resetResult();
  try {
    output.value = clean(source.value);
    result.hidden = false;
    statusText.textContent = '已完成，请核对下方链接。';
  } catch (error) { statusText.textContent = error.message; }
});
byId('copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(output.value);
    statusText.textContent = '已复制链接。';
  } catch {
    output.select();
    statusText.textContent = '已选中链接，请手动复制。';
  }
});

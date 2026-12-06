import request from '@/utils/request';

// 登录方法
export function loginNoPwd(username, password, code, uuid) {
  const data = {
    username: username,
    password: password,
    code,
    uuid,
  };
  return request({
    url: '/loginNoPwd',
    headers: {
      isToken: false,
    },
    method: 'post',
    data: data,
  });
}
// admin登录方法
export function adminLogin(username, password, code, uuid) {
  const data = {
    username: username,
    password: password,
    code,
    uuid,
  };
  return request({
    url: '/login',
    headers: {
      isToken: false,
    },
    method: 'post',
    data: data,
  });
}

// 注册方法
export function register(data) {
  return request({
    url: '/register',
    headers: {
      isToken: false,
    },
    method: 'post',
    data: data,
  });
}

// 获取用户详细信息
export function getInfo() {
  return request({
    url: '/getInfo',
    method: 'get',
  });
}

// 退出方法
export function logout() {
  return request({
    url: '/logout',
    method: 'post',
  });
}

// 获取验证码
export function getCodeImg() {
  return request({
    url: '/captchaImage',
    headers: {
      isToken: false,
    },
    method: 'get',
    timeout: 20000,
  });
}
//获取加密解密密钥
export function querySecretKey() {
  return request({
    url: '/getSecretKey',
    headers: {
      isToken: false,
    },
    method: 'get',
    timeout: 20000,
  });
}

export function parseCopyLink(data) {
  return request({
    url: '/wp/parseCopyLink',
    method: 'post',
    timeout: 20000,
    data: data,
  });
}

export function getImgUrl(data) {
  return request({
    url: '/quark/getImg',
    method: 'post',
    timeout: 20000,
    data: data,
  });
}

export function parseLinkReq(data) {
  return request({
    // url: '/wp/dlink',
    url: '/wp/source/fast/pc/dlink',
    // url: '/wp/pc/dlink',
    method: 'post',
    timeout: 20000,
    data: data,
  });
}
export function baiduAddReq(data) {
  return request({
    url: '/wp/changeVideo',
    method: 'post',
    timeout: 20000,
    data: data,
  });
}
// 百度转存到平台VIP账号并生成新分享链接（复制链接用，与 wp-wechart 一致）
export function baiduSaveAndShare(data) {
  return request({
    url: '/wp/baiduSaveAndShare',
    method: 'post',
    timeout: 20000,
    data: data,
  });
}
export function getPlayUrl(data) {
  return request({
    url: '/wp/getPlayUrl',
    method: 'post',
    timeout: 20000,
    data: data,
  });
}

export function parseLinkVisit(data) {
  return request({
    url: '/wp/pc/dlink',
    method: 'post',
    timeout: 20000,
    data: data,
  });
}

export function getSignReq(data) {
  return request({
    url: '/wp/getSign',
    method: 'post',
    timeout: 20000,
    data: data,
  });
}

export function getVip() {
  return request({
    url: '/vip/num',
    method: 'get',
    timeout: 20000,
  });
}

export function getCode(data) {
  return request({
    url: '/wp/getPcCodeNum',
    method: 'post',
    timeout: 20000,
    data: data,
  });
}

export function getInfoByUserKey(data) {
  return request({
    url: '/wp/getInfoByUserKey',
    method: 'post',
    timeout: 20000,
    data: data,
  });
}

export function tryDownUrl(data) {
  return request({
    url: '/wp/try/down',
    method: 'post',
    timeout: 20000,
    data: data,
  });
}

export function delCode(data) {
  return request({
    url: '/wp/del/code',
    method: 'post',
    timeout: 20000,
    data: data,
  });
}

export function getCourseByType(type) {
  return request({
    url: '/course/' + type,
    method: 'get',
    timeout: 20000,
  });
}

export function getSToken(data) {
  return request({
    url: '/quark/getToken',
    method: 'post',
    timeout: 20000,
    data: data,
  });
}

export function getQuarkFileList(data) {
  return request({
    url: '/quark/getList',
    method: 'post',
    timeout: 20000,
    data: data,
  });
}

export function quarkTransfer(data) {
  return request({
    url: '/quark/source/transfer',
    method: 'post',
    timeout: 20000,
    data: data,
  });
}

export function quarkAddReq(data) {
  return request({
    url: '/quark/change',
    method: 'post',
    timeout: 20000,
    data: data,
  });
}
// 夸克转存到平台VIP账号并生成新的永久公开分享链接（复制链接用，与 wp-wechart 一致）
export function quarkSaveAndShare(data) {
  return request({
    url: '/quark/saveAndShare',
    method: 'post',
    timeout: 20000,
    data: data,
  });
}

export function searchPanData(data) {
  return request({
    url: '/wp/search',
    method: 'post',
    timeout: 20000,
    data: data,
  });
}
export function searchTag(type) {
  return request({
    url: '/wp/searchTag',
    method: 'get',
    timeout: 20000,
  });
}

export function searchNames(data) {
  return request({
    url: '/wp/getName',
    method: 'post',
    timeout: 20000,
    data: data,
  });
}

export function getXdUrls(data) {
  return request({
    url: '/wp/getXdUrl',
    method: 'post',
    timeout: 20000,
    data: data,
  });
}

/* ------------------------------------------------------------------ */
/* 夸克 TV 端扫码登录 + WebDAV                                        */
/* ------------------------------------------------------------------ */

// 生成登录二维码（返回 {qrData, queryToken}）
export function getQuarkTvQrcode() {
  return request({
    url: '/quark/tv/qrcode',
    method: 'post',
    timeout: 30000,
  });
}

// 轮询扫码登录状态（{queryToken} → {status: waiting|confirmed|expired}）
export function checkQuarkTvQrcode(data) {
  return request({
    url: '/quark/tv/qrcode/status',
    method: 'post',
    timeout: 30000,
    data: data,
  });
}

// 查询当前用户绑定的夸克 TV 账号状态
export function getQuarkTvAccount() {
  return request({
    url: '/quark/tv/account',
    method: 'get',
    timeout: 20000,
  });
}

// 解绑当前用户的夸克 TV 账号
export function unbindQuarkTvAccount() {
  return request({
    url: '/quark/tv/account/unbind',
    method: 'post',
    timeout: 20000,
  });
}

// 夸克 TV 文件列表（拿 fid）
export function getQuarkTvFiles(params) {
  return request({
    url: '/quark/tv/files',
    method: 'get',
    timeout: 30000,
    params: params,
  });
}

<template>
  <div class="app-container quarktv">
    <!-- 挂载效果展示（登录与否均显示） -->
    <div class="webdav-guide">
      <h4 class="guide-title">挂载效果展示</h4>
      <div class="guide-images">
        <div v-for="item in guideImages" :key="item.src" class="guide-item">
          <el-image
            :src="item.src"
            :preview-src-list="guidePreviewList"
            :initial-index="guidePreviewList.indexOf(item.src)"
            fit="contain"
            class="guide-img"
            preview-teleported
          />
          <p class="guide-caption">{{ item.caption }}</p>
        </div>
      </div>
    </div>

    <!-- 未绑定：扫码登录 -->
    <div v-if="!account.bound" class="qr-section">
      <h3 class="title">请使用夸克 APP 扫码登录即可显示你的webdav地址</h3>
      <!-- <p class="hint">
        用<b>夸克App</b>扫描下方二维码并确认登录，登录后即可通过
        WebDAV / 直链播放你的夸克网盘视频。
      </p> -->

      <div class="qr-box">
        <img v-if="qrData" :src="qrData" alt="登录二维码" class="qr-img" />
        <div v-else class="qr-placeholder">{{ isLoggedIn ? '点击加载二维码...' : '开通权限登录后获取二维码' }}</div>
      </div>

      <el-button
        type="primary"
        :loading="qrLoading"
        :disabled="!isLoggedIn"
        :title="isLoggedIn ? '' : '请先登录后再获取二维码'"
        @click="generateQrcode"
      >{{ qrData ? '重新生成二维码' : '获取二维码' }}</el-button>
      <el-button
        type="primary"
        plain
        @click="adminQrVisible = true"
      >开通权限</el-button>

      <div v-if="qrData" class="qr-tip">
        <el-tag :type="statusTag.type" effect="dark">{{ statusTag.text }}</el-tag>
        <el-button v-if="status === 'expired'" link type="primary" @click="generateQrcode">
          二维码已过期，点击重新获取
        </el-button>
      </div>
    </div>

    <!-- 已绑定：文件浏览 + WebDAV 挂载 -->
    <div v-else class="bound-section">
      <div class="bound-header">
        <div>
          <h3 class="title">已绑定：{{ account.name || '夸克账号' }}</h3>
          <p class="hint">WebDAV 挂载信息（点击任意一项复制，网易爆米花 / Infuse / VidHub 等客户端可直接使用）：</p>
          <div class="dav-fields">
            <div class="dav-field">
              <span class="dav-label">服务器 IP</span>
              <code class="dav-value" @click="copy(davIp)">{{ davIp }}</code>
            </div>
            <div class="dav-field">
              <span class="dav-label">端口</span>
              <code class="dav-value" @click="copy(davPort)">{{ davPort }}</code>
            </div>
            <div class="dav-field">
              <span class="dav-label">路径</span>
              <code class="dav-value" @click="copy(davPath)">{{ davPath }}</code>
            </div>
            <div class="dav-field">
              <span class="dav-label">用户名</span>
              <code class="dav-value" @click="copy('你的本站账号')">{{ '你的本站账号' }}</code>
            </div>
            <div class="dav-field">
              <span class="dav-label">密码</span>
              <code class="dav-value" @click="copy('你的本站密码')">{{ '你的本站密码' }}</code>
            </div>
          </div>
          <!-- <p class="hint">（虚拟根目录 = 夸克网盘根目录）</p> -->
        </div>
        <div class="bound-actions">
          <el-button type="danger" plain @click="unbindAccount">解绑账号</el-button>
        </div>
      </div>

      <el-alert
        v-if="deviceLimit"
        class="device-limit-alert"
        type="error"
        title="设备数超限"
        description="登录设备数已达上限，请先在夸克App设置-账号与安全-登录设备解绑一个夸克TV，再重新扫码绑定。"
        :closable="false"
        show-icon
      />
      <el-table
        v-loading="fileLoading"
        :data="files"
        style="width: 100%"
      >
        <el-table-column prop="filename" label="文件名" min-width="280" show-overflow-tooltip />
        <el-table-column label="类型" width="90" align="center">
          <template #default="{ row }">
            <el-tag :type="row.isdir === 1 ? 'primary' : 'success'" size="small">
              {{ row.isdir === 1 ? '目录' : '文件' }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="大小" width="120">
          <template #default="{ row }">
            {{ row.isdir === 1 ? '-' : formatSize(row.size) }}
          </template>
        </el-table-column>
        <el-table-column label="修改时间" min-width="160">
          <template #default="{ row }">
            {{ formatTime(row.updated_at) }}
          </template>
        </el-table-column>
      </el-table>
    </div>
  </div>
  <!-- 未登录点 tab：扫码联系管理员开通权限 -->
  <el-dialog
    title="开通权限"
    class="qr-dialog"
    v-model="adminQrVisible"
    :append-to-body="true"
  >
    <div class="access-content">
      <div class="qr-container">
        <img class="qr-image" :src="yao" alt="开通权限二维码" />
      </div>
      <div class="access-info">
        <!-- <span class="access-badge">扫码开通</span> -->
        <p class="access-desc">由于服务器涨价维护成本提高，请赞助一下自助开通权限！</p>
        <p class="access-hint">开通权限后，管理员拉你进交流群，享受<span class="vip-text">vip</span>高质量服务!</p>
      </div>
    </div>
    <template #footer>
      <div class="dialog-footer">
        <el-button type="primary" class="access-btn" @click="openVip">点击开通权限</el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { getToken } from '@/utils/auth';
//import yao from '@/assets/images/前端.png';
import yao from '@/assets/images/独立2.png';
import webdavConfigImg from '@/assets/images/webdav-config.jpg';
import webdavLibraryImg from '@/assets/images/webdav-library.jpg';
import webdavPlayImg from '@/assets/images/webdav-play.jpg';
import {
  getQuarkTvQrcode,
  checkQuarkTvQrcode,
  getQuarkTvAccount,
  unbindQuarkTvAccount,
  getQuarkTvFiles,
} from '@/api/login';

const account = reactive({ bound: false, name: '', deviceId: '' });
const isLoggedIn = ref(!!getToken());
const qrData = ref('');
const qrLoading = ref(false);
const status = ref('');
const currentQueryToken = ref('');
let pollTimer = null;
const adminQrVisible = ref(false);
const files = ref([]);
/* 夸克设备数超限：页面常驻提醒，需解绑后重新扫码 */
const deviceLimit = ref(false);
const fileLoading = ref(false);

/** WebDAV 挂载效果截图（点击可放大预览） */
const guideImages = [
  { src: webdavConfigImg, caption: '1. 客户端配置 WebDAV 地址' },
  { src: webdavLibraryImg, caption: '2. 播放器自动刮削生成精美海报墙' },
  { src: webdavPlayImg, caption: '3. 播放网盘4K臻彩视频' },
];
const guidePreviewList = guideImages.map((item) => item.src);

/** 开通权限：跳转到 VIP 商品页 */
function openVip() {
  window.open('https://vip.ainsource.com/item/8', '_blank', 'noopener,noreferrer');
}

// WebDAV 挂载信息拆分字段（生产与站点可能不同域，须指向后端 API 域名）
const davIp = computed(() => {
  return '154.201.66.231';
});
const davPort = computed(() => {
  return '8089';
});
const davPath = computed(() => {
  return '/webdav';
});

/** 点击字段复制到剪贴板 */
function copy(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    navigator.clipboard.writeText(text).then(() => {
      ElMessage.success('已复制：' + text);
    }).catch(() => fallbackCopy(text));
  } else {
    fallbackCopy(text);
  }
}

function fallbackCopy(text) {
  const input = document.createElement('textarea');
  input.value = text;
  input.style.position = 'fixed';
  input.style.opacity = '0';
  document.body.appendChild(input);
  input.select();
  try {
    document.execCommand('copy');
    ElMessage.success('已复制：' + text);
  } catch (e) {
    ElMessage.error('复制失败，请手动选择复制');
  }
  document.body.removeChild(input);
}

const statusTag = computed(() => {
  if (status.value === 'confirmed') {
    return { type: 'success', text: '登录成功！' };
  }
  if (status.value === 'expired') {
    return { type: 'danger', text: '二维码已过期' };
  }
  return { type: 'warning', text: '等待扫码确认...' };
});

onMounted(() => {
  isLoggedIn.value = !!getToken();
  loadAccount();
});

onBeforeUnmount(() => {
  stopPolling();
});

async function loadAccount() {
  isLoggedIn.value = !!getToken();
  if (!isLoggedIn.value) {
//    adminQrVisible.value = true;
    return false;
  }
  try {
    const res = await getQuarkTvAccount();
    if (res.code === 200 && res.data.bound) {
      account.bound = true;
      account.name = res.data.name;
      account.deviceId = res.data.deviceId;
      loadFiles('0');
    }
  } catch (e) {
    // 未登录或无绑定，按未绑定处理
  }
}

async function generateQrcode() {
  if (!getToken()) {
    adminQrVisible.value = true;
    return false;
  } 
  stopPolling();
  qrLoading.value = true;
  status.value = '';
  try {
    const res = await getQuarkTvQrcode();
    if (res.code === 200) {
      qrData.value = res.data.qrData.startsWith('data:')
        ? res.data.qrData
        : 'data:image/jpeg;base64,' + res.data.qrData;
      currentQueryToken.value = res.data.queryToken;
      status.value = 'waiting';
      startPolling();
    } else {
      ElMessage.error(res.msg || '获取二维码失败');
    }
  } catch (e) {
    ElMessage.error('获取二维码失败：' + (e.message || e));
  } finally {
    qrLoading.value = false;
  }
}

function startPolling() {
  stopPolling();
  pollTimer = setInterval(checkStatus, 2000);
}

function stopPolling() {
  if (pollTimer) {
    clearInterval(pollTimer);
    pollTimer = null;
  }
}

async function checkStatus() {
  if (!currentQueryToken.value) return;
  try {
    const res = await checkQuarkTvQrcode({ queryToken: currentQueryToken.value });
    if (res.code !== 200) return;
    const st = res.data.status;
    if (st === 'confirmed') {
      status.value = 'confirmed';
      stopPolling();
      ElMessage.success('登录成功！账号已绑定');
      setTimeout(loadAccount, 800);
    } else if (st === 'expired') {
      status.value = 'expired';
      stopPolling();
    }
    // waiting 继续轮询
  } catch (e) {
    // 网络抖动忽略，继续轮询
  }
}

async function unbindAccount() {
  try {
    await ElMessageBox.confirm('解绑后需要重新扫码登录，确定解绑？', '提示', {
      type: 'warning',
    });
  } catch (e) {
    return;
  }
  try {
    const res = await unbindQuarkTvAccount();
    if (res.code === 200) {
      ElMessage.success('已解绑');
      account.bound = false;
      qrData.value = '';
      files.value = [];
    }
  } catch (e) {
    ElMessage.error('解绑失败：' + (e.message || e));
  }
}

async function loadFiles() {
  fileLoading.value = true;
  try {
    const res = await getQuarkTvFiles({
      parentFid: '0',
      pageIndex: 0,
      pageSize: 100,
    });
    if (res.code === 200) {
      files.value = res.data?.data?.files || [];
      deviceLimit.value = false;
    } else {
      // 设备数超限：常驻提醒，需解绑后重新扫码（区别于普通错误的一闪而过）
      deviceLimit.value = res.msg && res.msg.includes('设备数超限');
      if (!deviceLimit.value) {
        ElMessage.error(res.msg || '加载文件列表失败');
      }
    }
  } catch (e) {
    // 500 错误被 request.js 拦截器 reject 进这里，e.message 含后端 msg
    const msg = e?.message || String(e);
    if (msg.includes('设备数超限')) {
      deviceLimit.value = true;
    } else {
      ElMessage.error('加载文件列表失败：' + msg);
    }
  } finally {
    fileLoading.value = false;
  }
}

function formatSize(size) {
  if (!size) return '-';
  const units = ['B', 'KB', 'MB', 'GB', 'TB'];
  let val = Number(size);
  let i = 0;
  while (val >= 1024 && i < units.length - 1) {
    val /= 1024;
    i++;
  }
  return val.toFixed(1) + ' ' + units[i];
}

function formatTime(ts) {
  if (!ts) return '-';
  const num = Number(ts);
  // 夸克 updated_at 是毫秒；阈值 1e10 区分秒/毫秒（秒级时间戳都小于此值）
  const ms = num < 10000000000 ? num * 1000 : num;
  return new Date(ms).toLocaleString();
}

</script>

<style scoped>
.quarktv {
  padding: 20px;
}
.title {
  margin: 0 0 12px;
  font-size: 20px;
}
.hint {
  color: #909399;
  font-size: 13px;
  line-height: 1.7;
  margin: 0 0 10px;
}
.qr-section {
  max-width: 480px;
  margin: 40px auto;
  text-align: center;
}
.qr-box {
  margin: 20px 0;
}
.qr-img {
  width: 280px;
  height: 280px;
  border: 1px solid #ebeef5;
  border-radius: 8px;
}
.qr-placeholder {
  width: 280px;
  height: 280px;
  line-height: 280px;
  margin: 0 auto;
  border: 1px dashed #dcdfe6;
  border-radius: 8px;
  color: #c0c4cc;
}
.qr-tip {
  margin-top: 14px;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 10px;
}
.bound-section {
  padding-top: 10px;
}
.bound-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 20px;
  margin-bottom: 16px;
}
.dav-fields {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 10px;
  margin: 10px 0;
}
.dav-field {
  background: #f5f7fa;
  border: 1px solid rgba(148, 163, 184, 0.2);
  border-radius: 6px;
  padding: 8px 12px;
}
.dav-label {
  display: block;
  font-size: 12px;
  color: #909399;
  margin-bottom: 4px;
}
.dav-value {
  display: block;
  font-size: 14px;
  color: #409eff;
  cursor: pointer;
  word-break: break-all;
}
.dav-value:hover {
  text-decoration: underline;
}
.webdav-guide {
  margin: 0 0 24px;
}
.guide-title {
  margin: 0 0 12px;
  font-size: 15px;
  font-weight: 600;
  text-align: center;
}
.guide-images {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 16px;
}
.guide-item {
  width: auto;
  text-align: center;
}
.guide-img {
  display: block;
  width: 200px;
  height: 420px;
  margin: 0 auto;
  border: 1px solid #ebeef5;
  border-radius: 8px;
  background: #f5f7fa;
  cursor: zoom-in;
}
.guide-caption {
  margin: 10px 0 0;
  font-size: 14px;
  font-weight: 600;
  letter-spacing: 0.5px;
  white-space: nowrap;
  color: #409eff;
  background: linear-gradient(90deg, #409eff 0%, #6366f1 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}
.back-row {
  margin-top: 12px;
}
/* 弹窗通过 append-to-body 挂到 body 下，scoped 选择器匹配不到，需用 :global */
:global(.el-dialog.qr-dialog) {
  --el-dialog-width: min(660px, 92vw);
  border-radius: 16px;
  overflow: hidden;
  background: linear-gradient(180deg, #eef6ff 0%, #ffffff 46%);
  box-shadow: 0 20px 60px rgba(15, 23, 42, 0.18);
}
@media (max-width: 767px) {
  :global(.el-dialog.qr-dialog) {
    --el-dialog-width: 90%;
  }
}
:global(.el-dialog.qr-dialog .el-dialog__header) {
  padding: 18px 28px 0;
  margin-right: 0;
  text-align: center;
}
:global(.el-dialog.qr-dialog .el-dialog__title) {
  font-size: 20px;
  font-weight: 700;
  letter-spacing: 1px;
  color: #1f2937;
}
:global(.el-dialog.qr-dialog .el-dialog__headerbtn) {
  top: 12px;
  right: 14px;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  transition: background-color 0.2s;
}
:global(.el-dialog.qr-dialog .el-dialog__headerbtn:hover) {
  background-color: rgba(64, 158, 255, 0.12);
}
:global(.el-dialog.qr-dialog .el-dialog__body) {
  padding: 14px 28px 2px;
}
:global(.el-dialog.qr-dialog .el-dialog__footer) {
  padding: 10px 28px 18px;
}
.access-content {
  display: flex;
  align-items: center;
  gap: 20px;
}
.access-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  align-items: flex-start;
}
.access-badge {
  display: inline-block;
  padding: 5px 16px;
  border-radius: 999px;
  font-size: 13px;
  font-weight: 600;
  letter-spacing: 1px;
  color: #2563eb;
  background: rgba(64, 158, 255, 0.12);
  border: 1px solid rgba(64, 158, 255, 0.25);
}
.qr-container {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-shrink: 0;
  padding: 10px;
  border-radius: 16px;
  background: #ffffff;
  border: 1px solid #e4eefc;
  box-shadow: 0 8px 22px rgba(64, 158, 255, 0.18);
}
.qr-image {
  display: block;
  width: 210px;
  height: 210px;
  object-fit: contain;
  border-radius: 8px;
}
.access-desc {
  margin: 0;
  font-size: 13px;
  font-weight: 700;
  line-height: 1.6;
  white-space: nowrap;
  color: #2563eb;
  background: linear-gradient(90deg, #2563eb 0%, #7c3aed 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}
.access-hint {
  margin: 8px 0 0;
  font-size: 13px;
  line-height: 1.6;
  white-space: nowrap;
  color: #909399;
}
.vip-text {
  font-weight: 700;
  color: #f59e0b;
  background: linear-gradient(90deg, #f59e0b 0%, #ef4444 100%);
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}
.dialog-footer {
  display: flex;
  justify-content: center;
}
.access-btn {
  width: 280px;
  max-width: 100%;
  height: 44px;
  border: none;
  border-radius: 10px;
  font-size: 16px;
  font-weight: 600;
  letter-spacing: 1px;
  background: linear-gradient(135deg, #409eff 0%, #6366f1 100%);
  box-shadow: 0 8px 20px rgba(64, 158, 255, 0.35);
  transition: transform 0.2s, box-shadow 0.2s, filter 0.2s;
}
.access-btn:hover,
.access-btn:focus {
  background: linear-gradient(135deg, #409eff 0%, #6366f1 100%);
  filter: brightness(1.06);
  box-shadow: 0 10px 24px rgba(64, 158, 255, 0.45);
  transform: translateY(-1px);
}
.access-btn:active {
  transform: translateY(0);
  box-shadow: 0 4px 12px rgba(64, 158, 255, 0.3);
}
/* 小屏保持左右布局并整体缩小，避免弹窗被拉高 */
@media (max-width: 767px) {
  :global(.el-dialog.qr-dialog .el-dialog__header) {
    padding: 12px 16px 0;
  }
  :global(.el-dialog.qr-dialog .el-dialog__headerbtn) {
    top: 6px;
    right: 6px;
  }
  :global(.el-dialog.qr-dialog .el-dialog__body) {
    padding: 8px 16px 2px;
  }
  :global(.el-dialog.qr-dialog .el-dialog__footer) {
    padding: 8px 16px 14px;
  }
  .access-content {
    gap: 12px;
  }
  .qr-container {
    padding: 6px;
    border-radius: 12px;
  }
  .qr-image {
    width: 132px;
    height: 132px;
  }
  .access-desc {
    margin-top: 0;
    font-size: 14px;
    white-space: normal;
  }
  .access-hint {
    margin-top: 4px;
    font-size: 12px;
    white-space: normal;
  }
  .access-btn {
    height: 38px;
    font-size: 14px;
  }
}
</style>

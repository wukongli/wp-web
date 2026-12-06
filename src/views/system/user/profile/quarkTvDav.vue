<template>
  <div class="app-container quarktv">
    <!-- 未绑定：扫码登录 -->
    <div v-if="!account.bound" class="qr-section">
      <h3 class="title">夸克 TV 扫码登录</h3>
      <p class="hint">
        用<b>夸克网盘 TV 版 App</b> 扫描下方二维码并确认登录，登录后即可通过
        WebDAV / 直链播放你的夸克网盘视频。
      </p>

      <div class="qr-box">
        <img v-if="qrData" :src="qrData" alt="登录二维码" class="qr-img" />
        <div v-else class="qr-placeholder">二维码加载中...</div>
      </div>

      <el-button
        type="primary"
        :loading="qrLoading"
        @click="generateQrcode"
      >{{ qrData ? '重新生成二维码' : '获取二维码' }}</el-button>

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
          <p class="hint">WebDAV 挂载地址（Infuse / VLC / Rclone 等客户端可直接使用）：</p>
          <code class="dav-url">{{ davUrl }}</code>
          <p class="hint">
            用户名：你的本站账号　密码：你的本站密码　（虚拟根目录 = 夸克网盘根目录）
          </p>
        </div>
        <div class="bound-actions">
          <el-button type="danger" plain @click="unbindAccount">解绑账号</el-button>
        </div>
      </div>

      <el-table
        v-loading="fileLoading"
        :data="files"
        height="calc(100vh - 320px)"
        style="width: 100%; cursor: pointer"
        @row-click="onRowClick"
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
        <el-table-column label="操作" width="160" align="center">
          <template #default="{ row }">
            <el-button
              v-if="row.isdir === 1"
              type="primary"
              size="small"
              @click.stop="enterDir(row)"
            >进入</el-button>
            <el-button
              v-else
              type="success"
              size="small"
              :loading="row.playing"
              @click.stop="playFile(row)"
            >播放</el-button>
          </template>
        </el-table-column>
      </el-table>

      <div v-if="canGoBack" class="back-row">
        <el-button @click="goBack">← 返回上一级</el-button>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onBeforeUnmount } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import {
  getQuarkTvQrcode,
  checkQuarkTvQrcode,
  getQuarkTvAccount,
  unbindQuarkTvAccount,
  getQuarkTvFiles,
} from '@/api/login';

const account = reactive({ bound: false, name: '', deviceId: '' });
const qrData = ref('');
const qrLoading = ref(false);
const status = ref('');
const currentQueryToken = ref('');
let pollTimer = null;

const files = ref([]);
const fileLoading = ref(false);
const parentFid = ref('0');

const davUrl = computed(() => {
  const loc = window.location;
  return `${loc.protocol}//${loc.host}/webdav`;
});

const statusTag = computed(() => {
  if (status.value === 'confirmed') {
    return { type: 'success', text: '登录成功！' };
  }
  if (status.value === 'expired') {
    return { type: 'danger', text: '二维码已过期' };
  }
  return { type: 'warning', text: '等待扫码确认...' };
});

const canGoBack = computed(() => parentFid.value !== '0');

onMounted(() => {
  loadAccount();
});

onBeforeUnmount(() => {
  stopPolling();
});

async function loadAccount() {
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

async function loadFiles(fid) {
  parentFid.value = fid || '0';
  fileLoading.value = true;
  try {
    const res = await getQuarkTvFiles({
      parentFid: fid,
      pageIndex: 0,
      pageSize: 100,
    });
    if (res.code === 200) {
      files.value = res.data?.data?.files || [];
    } else {
      ElMessage.error(res.msg || '加载文件列表失败');
    }
  } catch (e) {
    ElMessage.error('加载文件列表失败：' + (e.message || e));
  } finally {
    fileLoading.value = false;
  }
}

function onRowClick(row) {
  if (row.isdir === 1) {
    enterDir(row);
  }
}

function enterDir(row) {
  loadFiles(row.fid);
}

function goBack() {
  loadFiles(parentFid.value === '0' ? '0' : parentFid.value);
}

async function playFile(row) {
  row.playing = true;
  // 302 直链：Infuse / VLC / 浏览器 video 标签都可直开
  window.open(`/quark/tv/play/${row.fid}`, '_blank');
  setTimeout(() => {
    row.playing = false;
  }, 3000);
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
  return new Date(Number(ts) * 1000).toLocaleString();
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
.dav-url {
  display: inline-block;
  background: #f5f7fa;
  padding: 6px 12px;
  border-radius: 4px;
  font-size: 14px;
  color: #409eff;
  margin: 4px 0;
}
.back-row {
  margin-top: 12px;
}
</style>

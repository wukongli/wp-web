<template>
  <div class="app-container home">
    <header>
      <div @click="goBack()" class="back-icon">
        <MySvg
          iconName="icon-fanhui"
          width="30px"
          height="30px"
          size="30"
        ></MySvg>
        <span style="margin-left: 15px">{{ loadData.rootBackTitle }}</span>
      </div>
      <div :title="loadData.bread" class="back-title">
        {{ loadData.bread }}
      </div>
    </header>
    <!--    <el-button-->
    <!--      style="margin: 10px 0"-->
    <!--      type="primary"-->
    <!--      plain-->
    <!--      icon="UploadFilled"-->
    <!--      :disabled="multiple"-->
    <!--      @click="handleParse"-->
    <!--      >批量解析</el-button-->
    <!--    >-->
    <!--    <el-button-->
    <!--        v-if="getToken()"-->
    <!--        type="primary"-->
    <!--        plain-->
    <!--        icon="Promotion"-->
    <!--    ><a href="https://vip.gssource.com" target="_blank">快速下载</a></el-button>-->
    <!--    <el-tag v-show="!multiple" style="margin-left:30px;" type="danger">有想做网盘影视会员副业的可以联系我！</el-tag>-->
    <!--    <el-tag style="margin-left:30px;" type="danger">注意：下载器请设置端口：127.0.0.1:9999</el-tag>-->
    <div id="content">
      <el-table
        v-loading="loadData.tableLoading"
        element-loading-text="数据正在加载中..."
        :data="loadData.tableData"
        height="calc(100vh - 200px)"
        style="width: 100%; cursor: pointer; font-size: 14px; font-weight: 600"
        class="wp-table"
        @selection-change="handleSelectionChange"
      >
        <!--        <el-table-column type="selection" width="50" align="center" />-->
        <el-table-column
          min-width="280px"
          prop="server_filename"
          label="文件名"
          show-overflow-tooltip
        >
          <template #default="scope">
            <div
              @click="parseList(scope.row)"
              style="display: flex; align-items: center"
            >
              <MySvg
                v-if="!scope.row.thumbs"
                :iconName="getIconClass(scope.row)"
                size="40"
              ></MySvg>
              <el-image
                style="width: 120px; height: 50px"
                v-if="scope.row.thumbs"
                :src="scope.row.thumbs.url3"
                fit="cover"
                :preview-src-list="[scope.row.thumbs.url3]"
                hide-on-click-modal
                preview-teleported
              >
              </el-image>
              <span style="margin-left: 10px">{{
                scope.row.server_filename
              }}</span>
            </div>
          </template>
        </el-table-column>
        <el-table-column
          prop="server_mtime"
          :formatter="timestampToTime"
          label="修改时间"
        />
        <!--        <el-table-column prop="updated_at" label="修改时间">-->
        <!--          <template #default="{row}">-->
        <!--            {{ timestampToTime(row.server_mtime) }}-->
        <!--          </template>-->
        <!--        </el-table-column>-->
        <el-table-column prop="size" :formatter="getFilesize" label="大小" />
        <!--        <el-table-column label="剩余下载次数"-->
        <!--          >{{-->
        <!--            parseInt(loadData.codeNum) > 5 ? '无限' : loadData.codeNum-->
        <!--          }}-->
        <!--          次</el-table-column-->
        <!--        >-->
        <el-table-column min-width="200px" label="操作">
          <template #default="scope">
            <el-button
              @click="vipDownLoad(scope.row)"
              v-if="!parseInt(scope.row.isdir) && !getToken()"
              icon="menu"
              :type="'warning'"
              size="small"
              >快速下载</el-button
            >
            <!--            <el-button-->
            <!--                @click="playVideo(scope.row)"-->
            <!--                v-if="!parseInt(scope.row.isdir)&& baiduShowPlay(scope.row)"-->
            <!--                :type="'success'"-->
            <!--                icon="videoPlay"-->
            <!--                size="small"-->
            <!--            >播放</el-button-->
            <!--            >-->
            <el-button
              v-if="!parseInt(scope.row.isdir)"
              :type="scope.row.status == 2 ? 'danger' : 'primary'"
              @click="downLoad(scope.row)"
              :disabled="scope.row.disable"
              :loading="scope.row.loading"
              icon="download"
              size="small"
            >
              <span v-if="scope.row.status === 0">{{
                getToken() ? '快速下载' : '下 载'
              }}</span>
              <span v-if="scope.row.status === 1">下载中</span>
              <span v-if="scope.row.status === 2">已下载</span>
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>
    <!-- 提示安装下载器弹窗 -->
    <el-dialog title="提示" v-model="loadData.dialogVisible" width="40%">
      <div class="down-title">请安装gopeed下载器并配置好端口！！</div>
      <div class="down-address">
        <span>配置说明：</span>
        <a
          href="https://docs.qq.com/doc/DWmNnb3ZIekdnWHJi?no_promotion=1"
          target="_blank"
        >
          https://docs.qq.com/doc/DWmNnb3ZIekdnWHJi?no_promotion=1</a
        >
      </div>
      <!--      <div class="down-address">-->
      <!--        <span>下载地址：</span>-->
      <!--        <a href="https://pc-lec.pages.dev/400110.cn.html?link=U2FsdGVkX196rlE9IpdHLhd3f5kKwVsiL54wrDZMfTltqVfkzQOw0cSsQ4F3ExfjQVZi5z7nywQnB%2BEj2dcYCQ%3D%3D" target="_blank">-->
      <!--          点击下载</a-->
      <!--        >-->
      <!--      </div>-->
      <template #footer>
        <span class="dialog-footer">
          <el-button type="primary" @click="loadData.dialogVisible = false"
            >确 定</el-button
          >
        </span>
      </template>
    </el-dialog>
    <!-- 扫描获取验证码弹窗 -->
    <el-dialog
      class="dia-code"
      height="300px"
      title="提示"
      v-model="loadData.WeCharVisible"
    >
      <el-image
          class="qr-code"
          :src="qrCode"
          fit="contain"
          :preview-src-list="qrCode ? [qrCode] : []"
          hide-on-click-modal
          preview-teleported
      >
      </el-image>
      <div v-if="loadData.shareUrl" style="text-align: center">
        <a
          :href="loadData.shareUrl"
          target="_blank"
          rel="noopener noreferrer"
          >{{ loadData.shareUrl }}</a
        >
      </div>
      <div class="file-name">文件名：{{ loadData.item.server_filename }}</div>
      <el-form ref="codeRef" :model="form" :rules="codeRules">
        <el-form-item
          style="width: 80%; margin: 10px auto 0"
          prop="code"
          label="请输入验证码"
        >
          <el-input v-model="form.code" auto-complete="off" />
        </el-form-item>
      </el-form>
      <div class="qr-hint">{{ loadData.qrTitle }}</div>
      <!--      <div class="qr-title">高峰期有时下载速度会变慢，建议上午或者晚上12点后批量下载，或者使用快速下载！</div>-->
      <!--      <div class="qr-title">想做网盘影视会员副业的可以联系我！</div>-->
      <template #footer>
        <span class="dialog-footer">
          <el-button type="primary" :loading="isSending" @click="onSubmit">{{
            downOrPlay ? '播 放' : '下 载'
          }}</el-button>
          <!--          <el-button v-else type="danger"-->
          <!--                     @click="trySend"-->
          <!--          >重 试</el-button>-->
        </span>
      </template>
    </el-dialog>
    <!-- 无限制下载 -->
    <el-dialog title="提示" v-model="loadData.noLimit" width="40%">
      <div class="qr-title">{{ loadData.item.server_filename }}</div>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="primary" :loading="isSending" @click="noLimit"
            >下 载</el-button
          >
          <!--          <el-button v-else type="danger"-->
          <!--                     @click="trySend"-->
          <!--          >重 试</el-button>-->
        </span>
      </template>
    </el-dialog>

    <!--    赞助下载弹窗-->
    <el-dialog title="提示" v-model="loadData.vipDown" width="40%">
      <img class="qr-code" :src="qrCode" alt="" />
      <div class="file-name">文件名：{{ loadData.item.server_filename }}</div>
      <div class="qr-title">
        快速下载无需验证码，不限文件大小，不限次数，自由下载！
      </div>
      <!--      <div class="qr-title">想做网盘影视会员副业的可以联系我！</div>-->
      <template #footer>
        <span class="dialog-footer">
          <el-button type="primary"
            ><a href="https://vip.ainsource.com" target="_blank"
              >点击开通快速下载</a
            ></el-button
          >
          <!--          <el-button type="primary">开通快速下载联系管理员</el-button>-->
        </span>
      </template>
    </el-dialog>

    <!-- 解析出错弹窗 -->
    <el-dialog title="提示" v-model="loadData.errorDia" width="40%">
      <img class="qr-code" :src="qrCode" alt="" />
      <div class="qr-hint">解析出错了，请联系管理员</div>
      <template #footer>
        <span class="dialog-footer">
          <el-button type="primary" @click="loadData.errorDia = false"
            >确 定</el-button
          >
        </span>
      </template>
    </el-dialog>
    <!-- 到达每天下载次数弹窗 -->
    <el-dialog
      :close-on-click-modal="false"
      class="play_dia"
      :style="{
        miHeight: '550px',
      }"
      :before-close="handleBeforeClose"
      :title="loadData.title"
      v-model="loadData.maxNum"
    >
      <div
        class="loading-content"
        v-loading="loadData.loading"
        element-loading-text="视频加载中..."
      >
        <div class="video_player" id="video-player"></div>
        <!--        <iframe-->
        <!--            ref="iframeRef"-->
        <!--            allowfullscreen-->
        <!--            webkitallowfullscreen-->
        <!--            mozallowfullscreen-->
        <!--            frameborder="0"-->
        <!--            :src="loadData.videoUrl">-->
        <!--        </iframe>-->
      </div>
      <el-button
        type="danger"
        size="small"
        icon="Warning"
        style="margin-top: 5px"
        >{{ loadData.diaHit }}</el-button
      >
      <!--      <el-button type="danger" style="position: relative;left:3px;bottom: 40px;">此资源只能在播放器内播放,请点击下方按钮播放</el-button>-->
      <div class="mobile_player" :close-on-click-modal="false">
        <div @click="openUrl(loadData.infuseUrl)">
          <el-tooltip
            class="box-item"
            effect="dark"
            content="苹果infuse播放器"
            placement="top-start"
          >
            <img :src="infuse" alt="" />
          </el-tooltip>
        </div>
        <!--        <div @click="openUrl(loadData.potUrl)">-->
        <!--          <el-tooltip-->
        <!--              class="box-item"-->
        <!--              effect="dark"-->
        <!--              content="potplayer播放器"-->
        <!--              placement="top-start"-->
        <!--          >-->
        <!--            <img :src="pot" alt="">-->
        <!--          </el-tooltip>-->
        <!--        </div>-->
        <div @click="openUrl(loadData.vlcUrl)">
          <el-tooltip
            class="box-item"
            effect="dark"
            content="vlc播放器"
            placement="top-start"
          >
            <img :src="vlc" alt="" />
          </el-tooltip>
        </div>
        <div @click="openUrl(loadData.maxUrl)">
          <el-tooltip
            class="box-item"
            effect="dark"
            content="安卓mx播放器"
            placement="top-start"
          >
            <img :src="mobilePlayer" alt="" />
          </el-tooltip>
        </div>
        <span>
          <el-link
            href="https://docs.qq.com/doc/DWlR0elZITll2VEZU?no_promotion=1"
            target="_blank"
            type="success"
            >播放器使用说明</el-link
          >
        </span>
      </div>
    </el-dialog>
    <!--    <div class="we-chart">-->
    <!--      <img :src="wechar" alt="" />-->
    <!--      <p class="con">有问题联系管理员</p>-->
    <!--    </div>-->
  </div>
</template>

<script setup name="Index">
import moment from 'moment';
import { useRoute } from 'vue-router';
import useUserStore from '@/store/modules/user';
import img from '@/assets/images/文件夹.png';
import { ElMessage } from 'element-plus';
import Cookies from 'js-cookie';
import infuse from '@/assets/logo/infuse.png';
import mobilePlayer from '@/assets/logo/mxplayer.png';
import vlc from '@/assets/logo/vlc.png';
import pot from '@/assets/logo/potplayer.png';
import Artplayer from 'artplayer';
import MySvg from '@/components/icon/Svg.vue';
const userStore = useUserStore();
import { onMounted } from 'vue';
import {
  generateRandomLetters,
  getFilesize,
  getIconClass,
  timestampToTime,
  userKey,
  formatToYMD,
  baiduShowPlay,
  baiduIsVideo,
} from '@/utils/wp';
import { setDownLoadRecord, shareUrl } from '@/api/system/vip';
import { onBeforeRouteLeave, onBeforeRouteUpdate } from 'vue-router';
import iron from '@/assets/images/钢铁侠.png';
import front from '@/assets/images/前端.png';
import duli from '@/assets/images/独立开发者.png';
import duli2 from '@/assets/images/独立2.png';
import yao from '@/assets/images/yaoyao.png';
import xiaochengxu from '@/assets/images/xiaochengxu.jpg';
import kuaituQrCode from '@/assets/qrCode/kuaitu.png';
import ucQrCode from '@/assets/qrCode/uc.png';
import xunleiQrCode from '@/assets/qrCode/xunlei.png';
import baiduQrCode from '@/assets/qrCode/baidu.png';
import quarkQrCode from '@/assets/qrCode/quark.png';
import { getToken } from '@/utils/auth';
import { decrypt } from '@/utils/jsencrypt';
import { generateDeviceFingerprint } from '@/utils/fingerprint';
const { proxy } = getCurrentInstance();
const route = useRoute();
const router = useRouter();
const codeRef = ref();
const form = reactive({
  code: '',
});
const isSending = ref(false);
const multiple = ref(true);
const fsIds = ref([]);
const selectItem = ref([]);
const pathList = ref([]);
const qrCodeList = ref([
  kuaituQrCode,
  ucQrCode,
  xunleiQrCode,
  baiduQrCode,
  quarkQrCode,
]);
const qrCode = ref('');
const loadData = reactive({
  bread: '',
  tableData: [],
  query: route.query,
  parseLinkParams: {
    timestamp: '',
    sign: '',
    fs_id: '',
    randsk: '',
    shareid: '',
    uk: '',
    code: '',
    link: '',
    index: 0,
  },
  dialogVisible: false,
  // fileName: '',
  realLink: '',
  WeCharVisible: false,
  noLimit: false,
  errorDia: false,
  // codeNum: '',
  tableLoading: true,
  fileSize: getToken() ? 100698669056 : 5368709120,
  routeData: [],
  rootBackTitle: '全部文件',
  vipDown: false,
  item: null,
  url: '',
  ckId: null,
  player: null,
  diaHit: '此资源只能点击下面按钮在播放器内播放！',
  isMobile: false,
  downType: null,
  qrTitle: null,
  shareUrl: null,
});
const downOrPlay = ref(true); //t
onMounted(() => {
  // const randomItem = qrCodeList.value[Math.floor(Math.random() * qrCodeList.value.length)];
  // qrCode.value = randomItem;
  const isMobile = () => {
    const userAgent = navigator.userAgent.toLowerCase();
    const isMobileUserAgent =
      /android|webos|iphone|ipad|ipod|blackberry|iemobile|opera mini/i.test(
        userAgent,
      );
    // 兜底检测：UA 被伪装为 PC 时，通过触屏 + 屏幕尺寸判断
    const hasTouch =
      navigator.maxTouchPoints > 0 ||
      window.matchMedia('(pointer: coarse)').matches;
    const isSmallScreen = window.innerWidth <= 1024;
    return isMobileUserAgent || (hasTouch && isSmallScreen);
  };
  loadData.isMobile = isMobile();
});
// 路由离开时的操作
onBeforeRouteLeave((to, from) => {
  proxy.$tab.closeOpenPage();
});
function getList() {
  // const userCode = Cookies.get('code');
  const data = Object.assign({ index: 0 }, route.query);
  parseCopyLink(data);
}
const codeRules = {
  code: [{ required: true, trigger: 'blur', message: '请输入验证码' }],
};

function goToIndex() {
  router.push({
    path: '/parse/login',
  });
}

function parseList(item) {
  const { isdir, path } = item;
  if (parseInt(isdir) === 1) {
    loadData.tableLoading = true;
    const data = {
      dir: path,
      root: '0', // 1 文件夹，0 文件
      shorturl: loadData.query.shorturl,
      pwd: loadData.query.pwd,
      index: loadData.parseLinkParams.index,
      // code:Cookies.get("code")
    };
    parseCopyLink(data);
  }
}
function parseCopyLink(params) {
  loadData.routeData.push(params);
  if (loadData.routeData.length === 1) {
    loadData.rootBackTitle = '全部文件';
    loadData.parseLinkParams.dir = '/';
  } else {
    loadData.parseLinkParams.dir = params.dir;
    loadData.rootBackTitle = '返回上一级';
  }
  // 获取文件列表
  userStore
    .parseCopyLink(params)
    .then((data) => {
      loadData.tableLoading = false;
      if (data.code === 200) {
        if (parseInt(data.data.errno) === 0) {
          const list = data.data.data.list;
          const title = data.data.data.title;
          loadData.bread = title;
          // const code = Cookies.get('code');
          list.forEach((item) => {
            // 0 下载，1，下载中
            item.status = 0;
            // if (parseInt(item.size) > loadData.fileSize) {
            //   item.disable = true;
            // }
          });
          loadData.tableData = list;
          loadData.parseLinkParams.seckey = data.data.data.seckey;
          loadData.parseLinkParams.shareid = data.data.data.shareid;
          loadData.parseLinkParams.uk = data.data.data.uk;
        } else {
          loadData.limitSpeedVisible = true;
          return;
        }
      }
    })
    .catch(() => {
      loadData.tableLoading = false;
      // loadData.errorDia = true;
    });
}

function playVideo(item) {
  // console.log(item);
  // loadData.item = item;
  // form.playName = localStorage.getItem("searchName") + item.server_filename;
  // loadData.playVideo = true;

  loadData.item = item;
  form.code = '';
  downOrPlay.value = true;
  loadData.loading = false;
  isSending.value = false;
  if (getToken()) {
    confirmVideo(loadData.item);
  } else {
    loadData.WeCharVisible = true;
  }
}
function handleBeforeClose() {
  isSending.value = false;
  loadData.videoUrl = '';
  loadData.maxNum = false;
  loadData.loading = false;
  loadData.infuseUrl = 'javascript:void(0)';
  loadData.maxUrl = 'javascript:void(0)';
  loadData.vlcUrl = 'javascript:void(0)';
  // loadData.potUrl = "javascript:void(0)";
  if (loadData.player && loadData.player.video) loadData.player.video.src = '';
  loadData.player?.destroy();
}
function openUrl(url) {
  // window.location.href = url;
  const a = document.createElement('a');
  a.href = url;
  a.style.display = 'none';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

async function downLoad(item) {
  // 目前仅支持下载视频格式文件
  // if (!baiduIsVideo(item)) {
  //   ElMessage.error('系统维护中，文件暂不支持下载，目前仅支持下载视频格式文件！');
  //   return;
  // }
  loadData.item = item;
  isSending.value = false;
  downOrPlay.value = false;
  // showParse.value = true;
  if (getToken()) {
    loadData.noLimit = true;
  } else {
    //后端生成用户唯一下载token
    const token = await generateDeviceFingerprint();
    const res = await userStore.getDownType(token);
    if (res.code === 200) {
      // localStorage.setItem('token', res.data.token);
      loadData.downType = res.data.type;
      qrCode.value = res.data.qrCodeUrl;
      loadData.qrTitle = res.data.qrTitle;
      loadData.shareUrl = res.data.shareUrl;
      form.code = '';
      loadData.WeCharVisible = true;
    }
  }
}

async function confirmVideo(item) {
  const { fid, server_filename, duration, size } = item;
  loadData.title = server_filename;
  loadData.WeCharVisible = false;
  loadData.maxNum = true;
  loadData.loading = true;
  const params = {
    shareid: loadData.parseLinkParams.shareid,
    uk: loadData.parseLinkParams.uk,
    randsk: loadData.parseLinkParams.seckey,
    sekey: loadData.parseLinkParams.seckey,
    fsId: loadData.item.fs_id,
    fs_ids: [loadData.item.fs_id],
    path: loadData.item.server_filename,
    userKey: userKey,
    size: loadData.item.size,
    pwd: loadData.query.pwd,
    surl: loadData.query.shorturl,
    url: `https://pan.baidu.com/s/${loadData.query.shorturl}`,
    dir: loadData.parseLinkParams.dir,
    fileNewName: form.playName,
    fileName: loadData.item.server_filename,
  };
  userStore
    .videoAdd(params)
    .then((res) => {
      if (res.code === 200) {
        if (!res.data.fileName) {
          ElMessage.error('视频播放失败,请更换资源或者下载后观看');
          loadData.loading = false;
          loadData.maxNum = false;
          return;
        }
        let path =
          'http://154.201.66.14:5244/d/videob/' +
          encodeURI('我的资源/' + res.data.fileName);
        loadData.videoUrl =
          'https://play.gssource.com/dd/videob/' +
          encodeURI('我的资源/' + res.data.fileName);
        const signUrl = path;
        loadData.infuseUrl = 'infuse://x-callback-url/play?url=' + signUrl;
        loadData.maxUrl =
          'intent:' +
          signUrl +
          '#Intent;package=com.mxtech.videoplayer.ad;S.title=' +
          res.data.fileName +
          ';end';
        loadData.vlcUrl = 'vlc://' + signUrl;
        // loadData.potUrl = "potplayer://"+signUrl;
        // const isPC = !/Android|iPhone|iPad|iPod|WAP|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent);
        loadData.loading = false;
        const option = {
          id: '/baidu/我的资源/' + res.data.fileName,
          container: '#video-player',
          url: loadData.videoUrl,
          title: res.data.fileName,
          volume: 1.0,
          autoplay: true,
          autoSize: false,
          autoMini: true,
          loop: false,
          flip: true,
          playbackRate: true,
          aspectRatio: true,
          // "screenshot": true,
          setting: true,
          hotkey: true,
          // pip: true,
          mutex: true,
          fullscreen: true,
          // fullscreenWeb: true,
          subtitleOffset: true,
          miniProgressBar: false,
          type: ext(res.data.fileName).toLowerCase().replace('.', ''),
          playsInline: true,
          theme: '#1890ff',
          quality: [],
          whitelist: [],
          settings: [],
          moreVideoAttr: {
            'webkit-playsinline': true,
            playsInline: true,
            crossOrigin: 'anonymous',
          },
          customType: {
            // 如果返回的视频是 HLS (m3u8) 格式，需要这个配置
            m3u8: function (video, url) {
              if (Hls.isSupported()) {
                const hls = new Hls();
                hls.loadSource(url);
                hls.attachMedia(video);
              } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
                video.src = url;
              }
            },
          },
          lang: 'zh-cn',
          i18n: {
            'zh-cn': {
              'Video load error': '此资源只能点击下面按钮在播放器内播放！',
            },
          },
          lock: true,
          fastForward: true,
          // autoPlayback: true,
          autoOrientation: true,
          airplay: true,
        };

        const player = new Artplayer(option);
        loadData.player = player;
        loadData.player.on('ready', () => {});
        loadData.player.on('video:ended', () => {});
        loadData.player.on('error', () => {
          loadData.player.notice.show =
            '此资源只能点击下面按钮在播放器内播放！';
          if (player.video.crossOrigin) {
            console.log(
              'Error detected. Trying to remove Cross-Origin attribute. Screenshot may not be available.',
            );
            loadData.player.video.crossOrigin = null;
          }
        });
      }
    })
    .catch(() => {
      loadData.loading = false;
      loadData.maxNum = false;
    });
}
function ext(path) {
  return path.split('.').pop() ?? '';
}

async function noLimit() {
  //直接下载文件
  isSending.value = true;
//  const result = loadData.isMobile ? await testGopeed() : await testMotrix();
  const result = await testGopeed();
  if (result === false) {
    loadData.dialogVisible = true;
    isSending.value = false;
    return;
  }
  if (result === 'active') {
    isSending.value = false;
    return;
  } // 已有任务进行中，已提示
  confirm(loadData.item);
}

const onSubmit = () => {
  proxy.$refs.codeRef.validate(async (valid) => {
    if (valid) {
      isSending.value = true;
      // const params = {
      //   code: form.code,
      //   userKey: userKey,
      //   fsId: loadData.item.fs_id,
      //   version: '1.0.9',
      // };
      if (!downOrPlay.value) {
//        const result = loadData.isMobile
//          ? await testGopeed()
//          : await testMotrix();
        const result = await testGopeed()
        if (result === false) {
          loadData.dialogVisible = true;
          isSending.value = false;
          return;
        }
        if (result === 'active'){
          isSending.value = false;
          return; // 已有任务进行中，已提示
        }
      }
      // if (downOrPlay.value) {
      //   userStore
      //       .getCodeNum(params)
      //       .then((res) => {
      //         if (res.code === 200) {
      //           if (res.data.data == 100) {
      //             confirmVideo(loadData.item);
      //           } else if (res.data.data == 60) {
      //             setTimeout(() => {
      //               isSending.value = false;
      //               ElMessage.error('今日播放次数已达上限，请明天再来！');
      //             }, 2000);
      //           } else if (res.data.data == 50) {
      //             setTimeout(() => {
      //               isSending.value = false;
      //               ElMessage.error(
      //                   '验证码错误,一个验证码只能播放一个文件,请重新获取!'
      //               );
      //             }, 1000);
      //           }
      //         }
      //       })
      //       .catch(() => {
      //         isSending.value = false;
      //       });
      //   return;
      // }
      if (parseInt(loadData.item.size) > loadData.fileSize) {
        ElMessage.error('文件大于5G下载速度较慢，请需登录卡密使用快速下载！');
        isSending.value = false;
        return false;
      }
      confirm(loadData.item);
      // userStore
      //   .getCodeNum(params)
      //   .then((res) => {
      //     if (res.code === 200) {
      //       if (res.data.data == 100) {
      //         confirm(loadData.item);
      //       }  else if (res.data.data == 60) {
      //         setTimeout(() => {
      //           isSending.value = false;
      //           ElMessage.error('今日解析次数已达上限，请明天再来！');
      //         }, 2000);
      //       } else if (res.data.data == 50) {
      //         setTimeout(() => {
      //           isSending.value = false;
      //           ElMessage.error(
      //             '验证码错误,一个验证码只能下载一个文件,请重新获取!'
      //           );
      //         }, 2000);
      //       }
      //     }
      //   })
      //   .catch(() => {
      //     isSending.value = false;
      //   });
    }
  });
};
async function confirm(item) {
  item.loading = true;
  item.status = 1;
  item.disable = true;
  const params = {
    shareid: loadData.parseLinkParams.shareid,
    uk: loadData.parseLinkParams.uk,
    randsk: loadData.parseLinkParams.seckey,
    sekey: loadData.parseLinkParams.seckey,
    fsId: item.fs_id,
    fs_ids: [item.fs_id],
    path: item.server_filename,
    userKey: userKey,
    size: item.size,
    pwd: loadData.query.pwd,
    surl: loadData.query.shorturl,
    url: `https://pan.baidu.com/s/${loadData.query.shorturl}`,
    dir: loadData.parseLinkParams.dir,
    fileName: item.server_filename,
    code: form.code,
    type: loadData.downType,
    token: await generateDeviceFingerprint(),
  };
  // const token = getToken();
  userStore
    .parseLink(params)
    .then((res) => {
      if (res.code === 200) {
        isSending.value = false;
        item.status = 0;
        item.loading = false;
        item.disable = false;
        loadData.WeCharVisible = false;
        loadData.noLimit = false;
        if (res.data.error_code === 31066) {
          item.status = 0;
          ElMessage.error('文件名含有特殊字符，请修改一下文件名重新下载！');
          return;
        }
        if (res.data.vip) {
          loadData.url = res.data.data.dlink;
          loadData.ua = res.data.data.ua;
          loadData.thread = res.data.data.thread;
        } else {
          loadData.url = res.data.data.urls[0].url;
          loadData.ua = res.data.data.ua;
          loadData.thread = res.data.data.thread;
        }
        sendToGopeed(item)
//        loadData.isMobile ? sendToGopeed(item) : sendToMotrix(item);
      } else {
        item.status = 0;
        item.disable = false;
        item.loading = false;
        // loadData.limitSpeedVisible = true;
      }
    })
    .catch(() => {
      item.status = 0;
      item.disable = false;
      item.loading = false;
      isSending.value = false;
      // loadData.errorDia = true;
    });
}

async function sendToMotrix(item) {
  // 发送到下载器
  fetch('http://127.0.0.1:16800/jsonrpc', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 'test1',
      method: 'aria2.addUri',
      params: [
        [loadData.url],
        {
          'user-agent': loadData.ua,
          'max-connection-per-server': loadData.thread + ''
        },
        // {
        //   'user-agent': loadData.ua,
        //   'max-connection-per-server': '256', // aria2 硬上限，写 255 无效！
        //   split: '256', // 分块数拉到 Motrix 上限
        //   'min-split-size': '1M', // 每块至少 1MB，减少碎片
        //   'disk-cache': '512M', // 务必加这条，避免磁盘卡顿
        // },
      ],
    }),
  })
    .then((r) => r.json())
    .then(() => {
      item.status = 2;
      ElMessage({
        message: `${item.server_filename}开始下载！`,
        type: 'success',
      });
    });
}

async function sendToGopeed(item) {
  // 调用API创建任务
  fetch('http://127.0.0.1:16800/api/v1/tasks', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      req: {
        url: loadData.url,
        extra: {
          header: {
            'User-Agent': loadData.ua,
            Accept: '*/*',
            'Accept-Encoding': 'gzip, deflate, br',
            Connection: 'keep-alive',
          },
        },
      },
      opts: {
        // HTTP协议专属配置
        http: {
          // 并发连接数，这就是你想要的"maxConnsPerHost"的API版本
          // chunkSize: 8388608,
          keepAlive: true,
          compression: true,
        },
        extra: {
          connections: loadData.thread,
          adaptive: false,   // 显式关闭自适应，确保 connections 被当作固定值
        },
        // 如果需要设置超时时间
        timeout: 120,
        maxRetries: 5,
      },
    }),
  })
    .then((resp) => resp.json())
    .then((res) => {
      item.status = 2;
      ElMessage({
        message: `${item.server_filename}开始下载！`,
        type: 'success',
      });
    })
    .catch((e) => {});
}

function goBack() {
  if (loadData.routeData.length === 1) {
    ElMessage.error('当前已是全部文件');
    return;
  }
  if (loadData.routeData.length > 1) {
    loadData.tableLoading = true;
    loadData.routeData.pop();
    const route = loadData.routeData.pop();
    parseCopyLink(route);
  }
}

// function goIndex(){
//   router.push({ path: '/login' });
// }
function init() {
  if (
    !route.query.shorturl ||
    !route.query.pwd ||
    !route.query.dir ||
    !route.query.root
  ) {
    router.push({ path: '/parse/login' });
    return;
  }
  loadData.tableLoading = true;
  // getUserByUserKey();
  getList();
  // getDownNum();
}
init();

// function getUserByUserKey(){
//   userStore.getUserInfo({userKey:userKey}).then((res)=>{
//     if(res.code === 200){
//       loadData.codeUrl = res.data.codeUrl;
//     }
//   })
// }

async function testMotrix() {
  return fetch('http://127.0.0.1:16800/jsonrpc', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      jsonrpc: '2.0',
      id: 'test',
      method: 'aria2.getVersion',
      params: [],
    }),
  })
    .then((resp) => resp.json())
    .then((res) => {
      // 检查是否返回成功（没有error字段）
      if (res && !res.error) {
        return true;
      }
      return false;
    })
    .catch((e) => {
      return false;
    });
}
async function testGopeed() {
  // 返回三态：true=可下载；'active'=已有任务进行中（已提示，不放行）；
  // false=下载器不可用（需弹安装提示）
  try {
    const resp = await fetch('http://127.0.0.1:16800/api/v1/tasks');
    const res = await resp.json();
    const tasks = res?.data || [];
    // gopeed 实测：running / pause / waiting 为活动态；finished / error 为终态
    const ACTIVE = ['running', 'pause', 'waiting'];
    const hasActive = tasks.some((t) => ACTIVE.includes(t.status));
    if (hasActive) {
      ElMessage.error('已有下载任务进行中，请等待下载完成后再下载新文件！');
      return 'active';
    }
  } catch (e) {
    // API 不可用视为下载器未安装
    return false;
  }
  return true;
}

function vipDownLoad(item) {
  loadData.item = item;
  loadData.vipDown = true;
}

function vipDownClick() {
  ElMessage.error('请扫码联系管理员开通权限！');
}

function handleSelectionChange(selection) {
  if (selection.length === 1 && parseInt(selection[0].isdir) === 1) {
    return false;
  }
  selectItem.value = selection;
  fsIds.value = selection.map((item) => item.fs_id);
  pathList.value = selection.map((item) => item.server_filename);
  multiple.value = !selection.length;
}

async function handleParse() {
  const token = getToken();
  if (!token) {
    ElMessage.error('批量解析请开通快速下载！');
    return false;
  }
  // 目前仅支持下载视频格式文件
  const invalidItem = selectItem.value.find((item) => !baiduIsVideo(item));
  if (invalidItem) {
    ElMessage.error(
      `「${invalidItem.server_filename}」维护中，暂不支持下载，目前仅支持下载视频格式文件！`,
    );
    return false;
  }
  const result = loadData.isMobile ? await testGopeed() : await testMotrix();
  if (result === false) {
    loadData.dialogVisible = true;
    return;
  }
  if (result === 'active') return; // 已有任务进行中，已提示
  if (fsIds.value.length > 10) {
    ElMessage.error('因网络原因，批量下载最大支持同时下载10个文件！');
    return false;
  }
  loadData.tableLoading = true;
  for (let i = 0; i < selectItem.value.length; i++) {
    const params = {
      shareid: loadData.parseLinkParams.shareid,
      uk: loadData.parseLinkParams.uk,
      randsk: loadData.parseLinkParams.seckey,
      sekey: loadData.parseLinkParams.seckey,
      userKey: 'main',
      fsId: fsIds.value[i],
      fs_ids: [fsIds.value[i]],
      path: pathList.value[i],
      size: selectItem.value[i].size,
      pwd: loadData.query.pwd,
      surl: loadData.query.shorturl,
      url: `https://pan.baidu.com/s/${loadData.query.shorturl}`,
      dir: loadData.parseLinkParams.dir,
    };
    userStore
      .parseLink(params)
      .then((res) => {
        if (res.code === 200) {
          if (i + 1 === selectItem.value.length) {
            loadData.tableLoading = false;
          }
          loadData.tableData.forEach((e) => {
            if (fsIds.value.includes(e.fs_id)) {
              e.status = 2;
              e.disable = true;
            }
          });
          if (res.data.vip) {
            loadData.url = res.data.data.dlink;
            loadData.ua = res.data.data.ua;
          } else {
            loadData.url = res.data.data.urls[0].url;
            loadData.ua = res.data.data.ua;
          }
          fetch('http://127.0.0.1:16800/api/v1/tasks', {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
            },
            body: JSON.stringify({
              req: {
                url: loadData.url,
                extra: {
                  header: {
                    'User-Agent': loadData.ua,
                  },
                },
              },
              opt: {
                extra: {
                  connections: 256,
                },
              },
            }),
          })
            .then((resp) => resp.json())
            .then((res) => {
              ElMessage({
                message: `${selectItem.value[i].server_filename}开始下载！`,
                type: 'success',
              });
            })
            .catch((e) => {});
        }
      })
      .catch((res) => {
        if (i + 1 === selectItem.value.length) {
          loadData.tableLoading = false;
        }
      });
  }
}
</script>

<style scoped lang="scss">
@media only screen and (max-width: 767px) {
  :deep(.dia-code) {
    width: 80%;
  }
  :deep(.el-dialog) {
    width: 96% !important;
  }
  :deep(.el-dialog__body) {
    padding: 0;
    padding-bottom: 20px;
  }

  /* 使用深度选择器修改局部 loading 样式 */
  .loading-content :deep(.el-loading-mask) {
    height: 350px;
    background-color: black !important;
  }
  .loading-content {
    width: 100%;
    height: 350px;
    background-color: black !important;
    .video_player {
      width: 100%;
      height: 350px;
      background-color: black !important;
    }
    iframe {
      width: 100%;
      height: 350px;
      background-color: black !important;
    }
  }
  .mobile_player {
    cursor: pointer;
    width: 530px;
    height: 50px;
    margin: auto;
    display: flex;
    align-items: center;
    img {
      margin-left: 5px;
      width: 40px;
      height: 40px;
    }
    span {
      margin-left: 5px;
    }
  }
}
@media only screen and (min-width: 767px) {
  /* 使用深度选择器修改局部 loading 样式 */
  .loading-content :deep(.el-loading-mask) {
    height: 400px;
    background-color: black !important;
  }
  .loading-content {
    width: 100%;
    height: 400px;
    background-color: black !important;
    padding-top: 45px;
    .video_player {
      width: 100%;
      height: 350px;
      background-color: black !important;
    }
  }
  .mobile_player {
    cursor: pointer;
    width: 530px;
    height: 50px;
    margin: auto;
    margin-top: 20px;
    display: flex;
    align-items: center;
    img {
      margin-left: 10px;
      width: 50px;
      height: 50px;
    }
    span {
      margin-left: 5px;
    }
  }
}
.home {
  width: 98%;
  height: calc(100vh - 100px);
  margin: auto;
  font-size: 18px;
  header {
    width: 100%;
    height: 40px;
    font-weight: bold;
    cursor: pointer;
    border: 1px solid #ccc;
    display: flex;
    .back-icon {
      height: 30px;
      svg {
        float: left;
        margin-top: 5px;
        margin-left: 15px;
      }
      span {
        float: left;
        line-height: 40px;
      }
      span:hover {
        color: #409eff;
      }
    }

    .back-title {
      margin-left: 20px;
      line-height: 40px;
      max-width: 80%;
      white-space: nowrap; /* 防止文本换行 */
      overflow: hidden; /* 隐藏超出容器的部分 */
      text-overflow: ellipsis; /* 用省略号表示被裁剪的文本 */
    }
  }
  .wp-table ::v-deep .el-table__body tr:hover > td {
    //background-color: #c0ffe7 !important;
    color: #409eff;
  }
  .qr-title {
    margin-top: 20px;
    text-align: center;
    font-size: 15px;
    font-weight: bold;
    color: #923333;
  }
  .file-name {
    margin-top: 20px;
    text-align: center;
    font-size: 15px;
    font-weight: bold;
  }
  .qr-code {
    width: 200px;
    height: 180px;
    margin: auto;
    display: block;
  }
  .qr-hint {
    margin-top: 20px;
    text-align: center;
    font-size: 20px;
    font-weight: bold;
    color: #e94242;
  }
  .down-title {
    margin-top: 20px;
    text-align: center;
    font-size: 20px;
    font-weight: bold;
    color: #e94242;
  }
  .down-address {
    display: block;
    margin-top: 20px;
    text-align: center;
    font-size: 20px;
    font-weight: bold;
  }
  .we-chart {
    width: 150px;
    height: 150px;
    position: fixed;
    bottom: 50px;
    right: 10px;
    cursor: pointer;
    //background: #53a7ff;
    color: black;
    font-weight: bold;
    z-index: 100;
    text-align: center;
    img {
      width: 100px;
      height: 100px;
      margin: 0;
    }
    .con {
      width: 100%;
      height: 20px;
      line-height: 20px;
      margin: 0;
      color: red;
    }
  }
}
</style>

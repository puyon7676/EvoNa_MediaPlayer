import { EvonaActions } from "./GameEnv.js";
import { HtmlMaker } from "./HtmlMaker.js";
import { HtmlMakerCommonCss, HtmlMakerMisc } from "./HtmlMaker.js";
import { HtmlMakerOptionInput } from "./HtmlMaker.js";
import { HtmlMakerOptionRadio, HtmlMakerOptionItemSelectTypes } from "./HtmlMaker.js";
import { HtmlMakerChoiceItem, HtmlMakerChoice, HtmlMakerChoiceTwinModes, HtmlMakerChoiceHeaderModes } from "./HtmlMaker.js";
import { HtmlMakerTable } from "./HtmlMaker.js";
import { HtmlMakerToolTipMgr, HtmlMakerToolTipCloseTypes, HtmlMakerToolTipMgrTypes } from "./HtmlMaker.js";
import { HtmlMakerCanvasTool } from "./HtmlMaker.js";
import { EvonaMessageBox, MessageBoxResultTypes } from "./MessageBox.js";
import { DragDropHelper } from "./HtmlMaker.js";
import { FileSelect } from "./HtmlMaker.js";
import { HtmlMakerUpDown, HtmlMakerUpDownDirTypes, HtmlMakerTimeSelect } from "./HtmlMaker.js";
import { ElectronTools } from "./ServerTools.js";
import { ytInfos, ytInfo, isYtUrlPrefix, isYtUrlShortPrefix, convYtUrlPrefix, convYtUrlShortPrefix } from "./YoutubeInfos.js";
import { folderSelectVisible, folderSelectSetCallback, folderSelectSetRowByPath } from "./mainNormal.js";
import { TimerHelper } from "./TimerHelper.js";
export class VideoPreview {
    pvVideoElem = null;
    makeHtml() {
        const videoCssName = this.pvVideoCssClassName();
        const width = 1920 / 8;
        const height = 1080 / 8;
        const html = `<video class=${videoCssName} id=${videoCssName}
style="display: none; width: ${width}px; height: ${height}px;">
</video>`.trim();
        return html;
    }
    attach(parentName = `msg-body`) {
        const palrentElems = document.getElementsByClassName(parentName);
        if (palrentElems.length >= 1) {
            const palrentElem = palrentElems[0];
            const videoCssName = this.pvVideoCssClassName();
            const elems = palrentElem.getElementsByClassName(videoCssName);
            if (elems.length >= 1) {
                const pvVideoElem = elems[0];
                //pvVideoElem.autoplay = true
                //pvVideoElem.controls = true
                this.pvVideoElem = pvVideoElem;
            }
        }
    }
    enableEvents() {
        if (this.pvVideoElem === null)
            return;
        const pvVideoElem = this.pvVideoElem;
        pvVideoElem.addEventListener(`loadedmetadata`, this.onVideoLoadedMetadata);
        pvVideoElem.addEventListener(`canplay`, this.onCanPlay);
        pvVideoElem.addEventListener(`canplaythrough`, this.onCanPlayThrough);
        pvVideoElem.addEventListener(`pause`, this.onPause);
        pvVideoElem.addEventListener(`ended`, this.onVideoEnded);
        pvVideoElem.addEventListener(`enterpictureinpicture`, this.onEnterPictureInPicture);
        pvVideoElem.addEventListener(`leavepictureinpicture`, this.onLeavePictureInPicture);
        pvVideoElem.addEventListener(`seeking`, this.onSeeking);
        pvVideoElem.addEventListener(`seeked`, this.onSeeked);
        pvVideoElem.addEventListener(`error`, this.onVideoError);
    }
    disableEvents() {
        if (this.pvVideoElem === null)
            return;
        const pvVideoElem = this.pvVideoElem;
        pvVideoElem.removeEventListener(`loadedmetadata`, this.onVideoLoadedMetadata);
        pvVideoElem.removeEventListener(`canplay`, this.onCanPlay);
        pvVideoElem.removeEventListener(`canplaythrough`, this.onCanPlayThrough);
        pvVideoElem.removeEventListener(`pause`, this.onPause);
        pvVideoElem.removeEventListener(`ended`, this.onVideoEnded);
        pvVideoElem.removeEventListener(`enterpictureinpicture`, this.onEnterPictureInPicture);
        pvVideoElem.removeEventListener(`leavepictureinpicture`, this.onLeavePictureInPicture);
        pvVideoElem.removeEventListener(`seeking`, this.onSeeking);
        pvVideoElem.removeEventListener(`seeked`, this.onSeeked);
        pvVideoElem.removeEventListener(`error`, this.onVideoError);
    }
    start(filePath, startSec) {
        if (this.pvVideoElem === null)
            return;
        this.pvVideoElem.src = filePath;
        this.pvVideoElem.currentTime = startSec;
        this.pvVideoElem.play();
        //this.videoElem.duration
        HtmlMakerMisc.SetVisible(this.pvVideoElem, true);
        this.startAutoPreviewEnd(30 * 1000);
    }
    stop() {
        this.stopAutoPreviewEnd();
        this.disableEvents();
        if (this.pvVideoElem === null)
            return;
        this.pvVideoElem.remove();
        this.pvVideoElem = null;
    }
    get previewElem() {
        return this.pvVideoElem;
    }
    pvVideoCssClassName() {
        return `evonaVideo-preview`;
    }
    onVideoLoadedMetadata = async (event) => {
        console.log(`**onVideoLoadedMetadata**`, event);
    };
    onCanPlay = async (event) => {
        console.log(`**onCanPlay**`, event);
    };
    onCanPlayThrough = async (event) => {
        console.log(`**onCanPlayThrough**`, event);
    };
    onPause = async (event) => {
        console.log(`**onPause**`, event);
    };
    onVideoEnded = async (event) => {
        //console.log(`**onVideoEnded**`, event)
        this.stopAutoPreviewEnd();
    };
    onEnterPictureInPicture = async (event) => {
        //console.log(`**onEnterPictureInPicture**`, event)
    };
    onLeavePictureInPicture = async (event) => {
        //console.log(`**onLeavePictureInPicture**`, event)
    };
    onSeeking = async (event) => {
        //console.log(`**onSeeking**`, event)
    };
    onSeeked = async (event) => {
        //console.log(`**onSeeked**`, event)
    };
    onVideoError = async (event) => {
        //console.log(`**onVideoError**`, event)
    };
    pvEndTimer = null;
    startAutoPreviewEnd(ms) {
        this.pvEndTimer = new TimerHelper();
        this.pvEndTimer.intervalMs = ms;
        this.pvEndTimer.isOneShot = false;
        this.pvEndTimer.start(this, this.onPreviewEnd);
    }
    stopAutoPreviewEnd() {
        if (this.pvEndTimer !== null) {
            this.pvEndTimer.clear();
            this.pvEndTimer = null;
        }
    }
    onPreviewEnd = async (arg) => {
        console.log(`**onPreviewEnd**`);
        if (this.pvVideoElem === null)
            return false;
        if (!this.pvVideoElem.paused)
            this.pvVideoElem.pause();
        return true;
    };
}
export class VideoPlay {
    //ローカル動画再生（videoタグ）
    isAvailVideoFiles(files) {
        let isOk = false;
        for (const file of files) {
            if (file.type === `video/mp4`)
                return true;
            if (file.type === `audio/mpeg`)
                return true;
        }
        return isOk;
    }
    onVideoLoadedMetadata = async (event) => {
        console.log(`**onVideoLoadedMetadata**`, event);
    };
    onCanPlay = async (event) => {
        console.log(`**onCanPlay**`, event);
    };
    onCanPlayThrough = async (event) => {
        console.log(`**onCanPlayThrough**`, event);
        this.isSeekEnd = false;
    };
    onPause = async (event) => {
        //console.log(`**onPause**`, event)
        const videoElem = event.target;
        const pauseTime = videoElem.currentTime;
        const duration = videoElem.duration;
        //console.log(`**onPause**`, pauseTime, duration)
        if (pauseTime === duration)
            return; //最後まで再生してポーズした場合は、NOP
        if (this.isSeekEnd) {
            this.isSeekEnd = false;
            return;
        }
        if (this.isNeedPauseToSeek === true) {
            this.endPauseToSeek();
        }
        /*保留
        let isDl = this.isPinP
        if (!this.isPinP) {
            const res = await ClipboardHelper.put(`${this.videoFile}\t${pauseTime}`)
            isDl = !res
        }
        if (isDl) {
            const pauseInfo = `${this.videoFile}\t${pauseTime}`
            this.downloadVideoInfoFile(`pauseInfo.txt`, pauseInfo)
        }
        */
        const path = this.videoFullPath.replace(/\\/g, '/');
        const pathArray = path.split(`/`);
        const pathNest = pathArray.length - 2;
        let srcType = ``;
        let url = ``;
        let subDir = ``;
        for (const [key, info] of this.videoSourceMap) {
            const urlArray = info.url.split(`/`);
            const urlNest = urlArray.length;
            if (pathNest === urlNest && pathArray[pathNest - 1] === urlArray[urlNest - 1]) {
                srcType = info.srcType;
                url = info.url;
                break;
            }
        }
        if (url !== ``) {
            subDir = path.substring(0, path.length - this.videoFile.length);
            subDir = subDir.substring(url.length + 1);
            subDir = subDir.substring(0, subDir.length - 1);
        }
        const media = this.mediaType();
        await this.sendWritePauseInfo(media, srcType, subDir, this.videoFile, pauseTime, duration);
        this.updateTimeSelectCtl(pauseTime);
        this.unfocus();
    };
    onVideoEnded = async (event) => {
        await this.videoPlayNext();
    };
    onEnterPictureInPicture = async (event) => {
        this.isPinP = true;
    };
    onLeavePictureInPicture = async (event) => {
        this.isPinP = false;
    };
    onSeeking = async (event) => {
        //console.log(`**onSeeking**`, event)
    };
    onSeeked = async (event) => {
        console.log(`**onSeeked**`, event);
        this.isSeekEnd = true;
    };
    onVideoError = async (event) => {
        console.log(`**onVideoError**`, event);
    };
    async getElectronFilePath(file) {
        const filePath = await file.text();
        return filePath;
    }
    async isUsingElectronFile(file) {
        return file.size < 1024 ? true : false;
    }
    async setPoster(localFilePath) {
        const poster = await this.sendExistPoster(localFilePath);
        if (poster === null)
            return;
        this.videoElem.poster = poster;
    }
    async setSrc(file) {
        this.videoFile = file.name;
        await this.sendSetTitle();
        if (await this.isUsingElectronFile(file)) {
            const filePath = await this.getElectronFilePath(file);
            await this.setPoster(filePath);
            this.videoElem.src = filePath;
            this.videoFullPath = filePath;
            this.repeatMap.set(file, filePath);
        }
        else {
            const url = URL.createObjectURL(file);
            this.videoElem.src = url;
            this.videoFullPath = ElectronTools.getFullPath(file) || ``;
            this.repeatMap.set(file, url);
        }
    }
    async revokeSrc() {
        const urls = this.repeatMap.entries();
        let existFile = null;
        for (const [file, url] of urls) {
            if (file.name === this.videoFile) {
                //URL.revokeObjectURL(url)
                if (!await this.isUsingElectronFile(file)) {
                    URL.revokeObjectURL(url);
                }
                existFile = file;
                if (!this.videoElem.paused) {
                    const media = this.mediaType();
                    await this.sendRemovePauseInfo(media, this.videoFile);
                }
                break;
            }
        }
        return existFile;
    }
    mediaType() {
        const media = this.videoFile.endsWith(`.mp4`) ? `mp4` : `mp3`;
        return media;
    }
    shuffle() {
        this.playList.sort(() => Math.random() - 0.5);
    }
    async videoPlayNext() {
        this.resetVideoEdit();
        this.updateTimeSelectCtl(0);
        const existFile = await this.revokeSrc();
        if (this.playList.length === 0 && !this.canRepaet) {
            this.videoFile = ``;
            return;
        }
        const videoInfo = this.playList[0];
        this.playList.splice(0, 1);
        await this.setSrc(videoInfo);
        await this.videoElem.play();
        //this.shuffle()
        if (this.canRepaet) {
            if (existFile !== null)
                this.playList.push(existFile);
            else {
                console.log(`**bug!!**`);
            }
        }
        if (this.playListCtl !== null) {
            const texts = new Array;
            texts.push(`${this.videoFile} ${this.currentPlayMark}`);
            this.playList.forEach(file => texts.push(this.fileToPlayDispText(file)));
            this.playListCtl.UpdateItems(texts);
        }
    }
    downloadVideoInfoFile(filename, content) {
        //const blob = new Blob([content], { type: 'text/plain;charset=utf-8;' });
        const blob = new Blob([content], { type: 'application/octet-stream' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = filename;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    }
    fileToPlayDispText(file) {
        let name = file.name;
        if (name.endsWith(`.mp3`)) {
            name = name.substring(0, name.length - 4);
        }
        if (name.endsWith(`.mp4`)) {
            name = name.substring(0, name.length - 4);
        }
        return `${name} [${file.type}]`;
    }
    videoDropVideoCssClassName() {
        return `evonaVideo-drop`;
    }
    canRepaet = true;
    isPinP = false;
    isSeekEnd = false;
    videoFile = ``;
    videoFullPath = ``;
    playList = new Array;
    repeatMap = new Map;
    videoCssName = ``;
    videoElem;
    isNeedPauseToSeek = false; //一時停止要求を出して一時停止した後にシーク実行するか
    pauseToSeekTo = 0; //一時停止要求を出して一時停止した後にシークする位置
    pauseToSeekOfs = 0; //一時停止要求を出して一時停止した後にシークする位置±オフセット(×1000)
    setupVideoElem() {
        this.videoCssName = this.videoDropVideoCssClassName();
        const videoElem = document.createElement(`video`);
        videoElem.className = this.videoCssName;
        videoElem.id = this.videoCssName;
        videoElem.style.display = `none`;
        videoElem.style.width = `98vw`; //`100vw`
        videoElem.style.height = `98vh`; //`100vh`
        //videoElem.style.position = `fixed`  //これを入れないとなぜか「ポインタ<div>」が下に表示される
        //videoElem.width = 100
        //videoElem.height = 100
        //videoElem.autoplay = true
        videoElem.controls = true;
        videoElem.addEventListener(`loadedmetadata`, this.onVideoLoadedMetadata);
        videoElem.addEventListener(`canplay`, this.onCanPlay);
        videoElem.addEventListener(`canplaythrough`, this.onCanPlayThrough);
        videoElem.addEventListener(`pause`, this.onPause);
        videoElem.addEventListener(`ended`, this.onVideoEnded);
        videoElem.addEventListener(`enterpictureinpicture`, this.onEnterPictureInPicture);
        videoElem.addEventListener(`leavepictureinpicture`, this.onLeavePictureInPicture);
        videoElem.addEventListener(`seeking`, this.onSeeking);
        videoElem.addEventListener(`seeked`, this.onSeeked);
        videoElem.addEventListener(`error`, this.onVideoError);
        document.body.appendChild(videoElem);
        this.videoElem = videoElem;
    }
    startPauseToSeek(seekTo, seekOfs) {
        if (this.videoElem.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
            console.log(`**startPauseToSeek**`, `cannot play`);
            return;
        }
        if (this.isNeedPauseToSeek === true) {
            console.log(`**startPauseToSeek**`, `already started`);
            return;
        }
        const pauseTime = this.videoElem.currentTime;
        const duration = this.videoElem.duration;
        let wantTime = (seekTo * 1000 + seekOfs) / 1000;
        if (seekTo < 0) {
            console.log(`**startPauseToSeek**`, `invalid seekTo params`);
            return;
        }
        if (wantTime < 0) {
            console.log(`**startPauseToSeek**`, `adjust wantTime start-time`);
            wantTime = 0;
        }
        if (wantTime > duration) {
            console.log(`**startPauseToSeek**`, `adjust wantTime end-time`);
            wantTime = duration;
        }
        if (!this.videoElem.paused) {
            this.isNeedPauseToSeek = true;
            this.pauseToSeekTo = seekTo;
            this.pauseToSeekOfs = seekOfs;
            this.videoElem.pause();
            console.log(`**startPauseToSeek**`, `pause start!! -> ${wantTime}`);
        }
        else {
            this.videoElem.currentTime = wantTime;
        }
    }
    endPauseToSeek() {
        if (this.isNeedPauseToSeek === true) {
            const wantTime = (this.pauseToSeekTo * 1000 + this.pauseToSeekOfs) / 1000;
            this.videoElem.currentTime = wantTime;
            console.log(`**endPauseToSeek**`, `pause to seeked!! -> ${wantTime}`);
        }
        this.isNeedPauseToSeek = false;
        this.pauseToSeekTo = 0;
        this.pauseToSeekOfs = 0;
    }
    env;
    dockUI;
    drogdrop = new DragDropHelper();
    fsHtmlMaker = new HtmlMaker;
    splashName = `splash-screen`;
    /**プレーヤの初期設定 */
    async setup(env, dockUI) {
        this.env = env;
        this.dockUI = dockUI;
        const res = await this.setupFolderTypes();
        if (res === false)
            return false;
        this.setupVideoElem();
        this.setupYtPlayer();
        this.dockUI.videoPlay = this.videoElem;
        this.drogdrop.onDropFiles = this.doDropVideoFiles;
        this.drogdrop.Start(this.videoCssName);
        this.isSetupErr = false;
        return true;
    }
    isSetupErr = true;
    async setupFolderTypes() {
        if (this.env.action === EvonaActions.YtPlay)
            return true;
        try {
            const sources = await this.env.loadJson(`./folderTypes.config`);
            const map = new Map(Object.entries(sources));
            for (const [key, info] of map) {
                //console.log(key, info)
                this.videoSourceMap.set(key, info);
            }
            await this.sendScanDirs();
            return true;
        }
        catch {
            if (this.videoToolTip !== null) {
                this.videoToolTip.SetVisible(false);
            }
            const msgbox = new EvonaMessageBox;
            msgbox.setOk();
            const res = await msgbox.showWait(`フォルダ設定を初期化します。`);
            if (res === MessageBoxResultTypes.Yes) {
            }
            this.videoSourceMap = new Map([
                [`audio1`, { displayText: `音声再生１`, srcType: `audio1`, url: ``, subDirs: new Array }],
                [`audio2`, { displayText: `音声再生２`, srcType: `audio2`, url: ``, subDirs: new Array }],
                [`video1`, { displayText: `動画再生１`, srcType: `video1`, url: ``, subDirs: new Array }],
                [`video2`, { displayText: `動画再生２`, srcType: `video2`, url: ``, subDirs: new Array }],
            ]);
        }
        return false;
    }
    /**プレーヤの初期設定に失敗した場合にフォルダ選択を表示 */
    showFolderUI() {
        if (this.folderTypeToolTip === null)
            return;
        this.folderTypeToolTip.SetVisible(true);
    }
    /**ローカル保存したコンテンツの指定メディア・指定フォルダ内の全ファイルを列挙 */
    async scanMediaFiles(folderType, folderList) {
        //const info = this.videoSourceMap.get(folderType)
        //if (info === undefined) return
        //const srcType = info.srcType
        let srcType = undefined;
        for (const [key, info] of this.videoSourceMap) {
            if (info.srcType === folderType) {
                srcType = folderType;
                break;
            }
        }
        if (srcType === undefined)
            return;
        if (this.folderNameToolTip === null)
            return;
        const rows = this.folderNameToolTip.TableRows();
        if (rows === null)
            return;
        const fileArray = new Array;
        for (const row of rows) {
            const rowIndex = row.rowIndex;
            if (this.folderTypeList[rowIndex] !== srcType)
                continue;
            const elems = this.folderNameToolTip.RowElems(rowIndex);
            if (elems === null)
                continue;
            const nameElem = elems.get(this.folderNameCssClassName());
            if (nameElem === undefined)
                continue;
            let folderName = nameElem.dataset.classify;
            if (folderName === undefined)
                continue;
            folderName = folderName.substring(this.folderNamePrefix.length + 1);
            let exist = false;
            for (const subFolder of folderList) {
                if (folderName.includes(subFolder)) {
                    exist = true;
                }
            }
            if (!exist)
                continue;
            console.log(folderName);
            await this.scanFilesByFolder(folderName, fileArray);
        }
        await this.setupVideoModePlayList(fileArray);
    }
    async scanFilesByFolder(folderName, fileArray) {
        const filePathList = await this.sendScanFiles(folderName) || [];
        for (const filePath of filePathList) {
            if (filePath.includes(`._`))
                continue;
            const pathArray = filePath.replace(/\\/g, '/').split(`/`);
            const prop = filePath.endsWith(`.mp3`) ? { type: "audio/mpeg" } : { type: "video/mp4" };
            const file = new File([`${filePath}`], pathArray[pathArray.length - 1], prop);
            const fileSign = await file.text();
            console.log(file, fileSign);
            fileArray.push(file);
        }
    }
    /**再生/一時停止 */
    async playAction() {
        if (this.dockUI.selectedPlayer === this.videoElem) {
            if (this.videoElem === null)
                return;
            if (this.videoElem.paused)
                await this.videoElem.play();
            else if (this.videoElem.played)
                await this.videoElem.pause();
        }
        else {
            if (this.ytPlayer === null)
                return;
            const state = this.ytPlayer.getPlayerState();
            if (state === 1) //再生中
                this.ytPlayer.pauseVideo();
            else if (state === 2) //一時停止中
                this.ytPlayer.playVideo();
        }
    }
    /**ポーズ一覧 */
    async togglePauseUI() {
        if (this.pauseToolTip === null)
            return;
        const visible = this.pauseToolTip.GetVisible();
        this.pauseToolTip.SetVisible(!visible);
        if (this.dockUI.selectedPlayer === this.videoElem) {
            if (this.videoElem === null)
                return;
            if (!visible) {
                //表示したらポーズ
                if (this.videoElem.played)
                    await this.videoElem.pause();
                //表示したらポーズ一覧更新
                this.remakePauseList();
            }
            else {
                //非表示しても再開なし！
            }
        }
        else {
            if (this.ytPlayer === null)
                return;
            const state = this.ytPlayer.getPlayerState();
            if (!visible) {
                //表示したらポーズ
                if (state === 1) //再生中
                    this.ytPlayer.pauseVideo();
            }
            else {
                //非表示しても再開なし！
            }
        }
    }
    /**行送り */
    moveNext(dlgName) {
        if (this.playListCtl !== null) {
            if (dlgName === this.playListCtl.name) {
                this.playListCtl.MoveNextRow();
            }
        }
        if (this.folderNameToolTip !== null) {
            if (dlgName === this.folderNameToolTip.name) {
                this.folderNameToolTip.MoveNextRow();
            }
        }
    }
    /**行戻し */
    movePrev(dlgName) {
        if (this.playListCtl !== null) {
            if (dlgName === this.playListCtl.name) {
                this.playListCtl.MovePrevRow();
            }
        }
        if (this.folderNameToolTip !== null) {
            if (dlgName === this.folderNameToolTip.name) {
                this.folderNameToolTip.MovePrevRow();
            }
        }
    }
    /**全画面 */
    async toggleFullScreen() {
        console.log(`**toggleFullScreen**`);
        if (!this.isInElectron)
            return;
        // 【Electron環境の場合】
        // ブラウザエラーを防ぐため、この中だけで electron を読み込む
        const { ipcRenderer } = window.require('electron');
        console.log(`**toggleFullScreen::request**`);
        const res = await ipcRenderer.invoke('win-action', 'toggle-fullscreen');
    }
    /**最初から再生 */
    async playBack() {
        if (this.dockUI.selectedPlayer === this.videoElem)
            this.videoElem.currentTime = 0;
        else {
            this.ytPlayer.seekTo(0, true);
            this.ytPlayer.playVideo();
        }
    }
    /**次再生 */
    async playNext() {
        if (this.dockUI.selectedPlayer === this.videoElem)
            await this.videoPlayNext();
        else
            await this.ytPlayNext();
    }
    /**リジューム再生の要否判定 */
    async isResumePlay(pinfo, title) {
        /*
        再生時間5分未満の場合：９６％再生していたら、リジューム確認なし。
        再生時間5分以上の場合：再生残り時間が１分未満の場合、リジューム確認なし。
        →確認しない場合、リジュームしない＆情報削除
        */
        const duration = pinfo.len;
        const pausePos = pinfo.pos;
        let resume = false;
        if (duration <= 5 * 60) {
            const ratio = pausePos / duration;
            if (ratio < 0.96)
                resume = true;
        }
        else {
            const remain = duration - pausePos;
            if (remain >= 60)
                resume = true;
        }
        if (resume) {
            resume = false;
            const msgbox = new EvonaMessageBox;
            msgbox.setYesNo();
            const res = await msgbox.showWait(`リジューム再生しますか？<br><br>${title}`);
            if (res === MessageBoxResultTypes.Yes) {
                resume = true;
                await this.sendRemovePauseInfo(pinfo.media, pinfo.file);
            }
        }
        return resume ? pausePos : 0;
    }
    doDropVideoFiles = async (elem, files) => {
        const fileArray = new Array;
        for (const file of files) {
            if (file.name.includes(`._`))
                continue;
            fileArray.push(file);
        }
        if (this.isAvailVideoFiles(fileArray) === false)
            return;
        await this.setupVideoModePlayList(fileArray);
    };
    async setupVideoModePlayList(fileArray) {
        let isFirstPlay = this.playList.length === 0 && this.videoFile === ``;
        let isFirstMsg = true;
        if (!isFirstPlay) {
            const parentClassName = this.videoElem.className;
            const msgbox = new EvonaMessageBox;
            msgbox.setParent(parentClassName);
            msgbox.setYesNo();
            const res = await msgbox.showWait(`再生リストを空にして追加しますか？`);
            if (res === MessageBoxResultTypes.Yes) {
                this.playList.splice(0, this.playList.length);
                isFirstPlay = true;
                isFirstMsg = false;
            }
        }
        for (let iList = 0; iList < fileArray.length; iList++) {
            const file = fileArray[iList];
            let isOk = false;
            if (file.type === `video/mp4`)
                isOk = true;
            else if (file.type === `audio/mpeg`)
                isOk = true;
            if (!isOk)
                continue;
            this.playList.push(file);
        }
        this.shuffle();
        const file = this.playList[0];
        if (isFirstPlay) {
            this.videoFile = file.name;
            let currentTime = 0;
            if (isFirstMsg) {
                /*
                await ClipboardHelper.put(`${this.videoFile}`)

                const parentClassName = this.videoElem.className
                const msgbox = new EvonaMessageBox
                msgbox.setParent(parentClassName)
                let res: MessageBoxResultType = MessageBoxResultTypes.None
                res = await msgbox.showWait(`${this.videoFile}<br>ファイル名を検索して続きの時間をコピーすると再開します`)

                let currentTimeText = await ClipboardHelper.get() || `0`
                const currentTimeArray = currentTimeText.split(`\t`)
                currentTimeText = currentTimeArray[currentTimeArray?.length - 1]
                currentTime = isNaN(Number(currentTimeText)) ? 0 : Number(currentTimeText)
                */
                const media = this.mediaType();
                const resumeInfo = await this.sendReadPauseInfo(media, this.videoFile);
                if (resumeInfo !== null) {
                    const playPos = await this.isResumePlay(resumeInfo, resumeInfo.file);
                    currentTime = playPos;
                }
                else {
                    currentTime = 0;
                }
            }
            await this.setSrc(file);
            this.videoElem.currentTime = currentTime;
            await this.videoElem.play();
            this.updateTimeSelectCtl(currentTime);
            this.playList.splice(0, 1);
        }
        this.setPlayListItems = this.setVideoPlayListItems;
        if (this.playListCtl !== null) {
            //表示中なら内容を更新
            this.makePlayListCtl();
        }
    }
    //ここから共通部分
    isInElectron = ElectronTools.isInElectron;
    videoToolTip = null; //動画再生コントロール
    videoEditToolTip = null; //ローカル動画編集
    playEditToolTip = null; //プレイリスト編集
    playListCtl = null; //プレイリスト表示
    currentPlayMark = `🎦`;
    getPausedCurrentTime() {
        if (this.dockUI.selectedPlayer === this.videoElem) {
            if (this.videoElem.src.length === 0)
                return -1;
            if (this.videoElem.paused)
                return this.videoElem.currentTime;
        }
        else {
            const state = this.ytPlayer.getPlayerState();
            switch (state) {
                case 1: //再生中
                    return -1;
                case 2: //一時停止
                    const pauseTime = this.ytPlayer.getCurrentTime();
                    return pauseTime;
            }
        }
        return -1;
    }
    getDuration() {
        if (this.dockUI.selectedPlayer === this.videoElem) {
            return this.videoElem.duration;
        }
        else {
            const duration = this.ytPlayer.getDuration();
            return duration;
        }
        return -1;
    }
    isInDuration(timeText, aDuration) {
        const timeArray = timeText.split(`:`);
        const seconds = Number(timeArray[0]) * 3600 + Number(timeArray[1]) * 60 + Number(timeArray[2]);
        if (seconds < aDuration)
            return seconds;
        return -1;
    }
    setCurrentTime(seconds) {
        if (this.dockUI.selectedPlayer === this.videoElem) {
            this.videoElem.currentTime = seconds;
        }
        else {
            this.ytPlayer.seekTo(seconds, true); //操作していない前提
        }
    }
    async sendSetTitle() {
        if (!this.isInElectron)
            return;
        let title = ``;
        if (this.dockUI.selectedPlayer === this.videoElem) {
            title = this.videoFile;
        }
        else {
            title = ytInfos[this.ytIndex].title;
        }
        // 【Electron環境の場合】
        // ブラウザエラーを防ぐため、この中だけで electron を読み込む
        const { ipcRenderer } = window.require('electron');
        console.log("Electron環境を検出しました。メインプロセスに合図を送ります。");
        //ipcRenderer.send('win-action');
        const result = await ipcRenderer.invoke('win-action', 'set-title', title);
    }
    async sendScanDirs() {
        console.log(`**sendScanDirs**`);
        if (!this.isInElectron)
            return;
        // 【Electron環境の場合】
        // ブラウザエラーを防ぐため、この中だけで electron を読み込む
        const { ipcRenderer } = window.require('electron');
        //console.log("Electron環境を検出しました。メインプロセスに合図を送ります。")
        for (const [key, src] of this.videoSourceMap) {
            const homeDir = src.url;
            //ipcRenderer.send('win-action');
            const resSubDirs = await ipcRenderer.invoke('win-action', 'scan-dir', homeDir);
            console.log(`**sendScanDir::dir**`, homeDir, resSubDirs);
            const subDirs = resSubDirs;
            for (const subDir of subDirs) {
                if (subDir.endsWith(`.files`))
                    continue;
                this.titles.push(subDir.replace(/\\/g, '/'));
                /*
                const resFiles = await ipcRenderer.invoke('win-action', 'scan-files', subDir)
                console.log(`**sendScanDirs::files**`, subDir, resFiles)
                const subFiles = resFiles as string[]
                */
            }
        }
        const jaCollator = new Intl.Collator('ja', {
            numeric: true, // ★ ×5 と ×10 を数値として比較（×5 < ×10 にする）
            ignorePunctuation: false, // ★ カッコや記号の差分（半角/全角、記号の種類）も無視せず識別する
            sensitivity: 'accent' // ★ 濁点・半濁点・小文字（ぁ/あ）などの差分を厳密に区別してソートする！
        });
        const isAsc = true;
        this.titles.sort((a, b) => {
            return isAsc
                ? jaCollator.compare(a, b)
                : jaCollator.compare(b, a);
        });
    }
    async sendScanFiles(subDir) {
        console.log(`**sendScanDir**`);
        if (!this.isInElectron)
            return null;
        // 【Electron環境の場合】
        // ブラウザエラーを防ぐため、この中だけで electron を読み込む
        const { ipcRenderer } = window.require('electron');
        console.log(`**sendScanFiles::request**`, subDir);
        const resFiles = await ipcRenderer.invoke('win-action', 'scan-files', subDir);
        console.log(`**sendScanFiles::files**`, subDir, resFiles);
        const subFiles = new Array;
        for (const file of resFiles) {
            if (file.toLowerCase().endsWith(`.jpg`))
                continue;
            subFiles.push(file);
        }
        return subFiles;
    }
    async sendAudioExtraction(mp4, mp3) {
        console.log(`**sendAudioExtraction**`);
        if (!this.isInElectron)
            return null;
        // 【Electron環境の場合】
        // ブラウザエラーを防ぐため、この中だけで electron を読み込む
        const { ipcRenderer } = window.require('electron');
        console.log(`**sendAudioExtraction::request**`, mp4, mp3);
        const bodyText = JSON.stringify({ fileMp4: mp4, fileMp3: mp3 });
        const result = await ipcRenderer.invoke('win-action', 'audio-ext', bodyText);
        console.log(`**sendAudioExtraction::result**`, result);
    }
    async sendExistPoster(mp4) {
        console.log(`**sendExistPoster**`);
        if (!this.isInElectron)
            return null;
        // 【Electron環境の場合】
        // ブラウザエラーを防ぐため、この中だけで electron を読み込む
        const { ipcRenderer } = window.require('electron');
        console.log(`**sendExistPoster::request**`, mp4);
        const bodyText = JSON.stringify({ fileMp4: mp4 });
        const result = await ipcRenderer.invoke('win-action', 'check-exist-poster', bodyText);
        console.log(`**sendExistPoster::result**`, result);
        return result;
    }
    async sendWriteFolderTypes() {
        console.log(`**sendWriteFolderTypes**`);
        if (!this.isInElectron)
            return null;
        // 【Electron環境の場合】
        // ブラウザエラーを防ぐため、この中だけで electron を読み込む
        const { ipcRenderer } = window.require('electron');
        console.log(`**sendWriteFolderTypes::request**`);
        const array = new Array;
        this.videoSourceMap.forEach((info, key) => array.push(info));
        const jsonText = JSON.stringify(array, null, 2);
        const result = await ipcRenderer.invoke('win-action', 'write-foldertypes-config', jsonText);
        console.log(`**sendWriteFolderTypes::result**`, result);
        return result;
    }
    async sendWritePauseInfo(media, srcType, subDir, file, pos, len) {
        console.log(`**sendWritePauseInfo**`);
        if (!this.isInElectron)
            return null;
        // 【Electron環境の場合】
        // ブラウザエラーを防ぐため、この中だけで electron を読み込む
        const { ipcRenderer } = window.require('electron');
        console.log(`**sendWritePauseInfo::request**`);
        const jsonText = JSON.stringify({ media: media, srcType: srcType, subDir: subDir, file: file, pos: pos, len: len });
        const result = await ipcRenderer.invoke('win-action', 'write-pause-info', jsonText);
        console.log(`**sendWritePauseInfo::result**`, result);
        return result;
    }
    async sendRemovePauseInfo(media, file) {
        console.log(`**sendRemovePauseInfo**`);
        if (!this.isInElectron)
            return null;
        // 【Electron環境の場合】
        // ブラウザエラーを防ぐため、この中だけで electron を読み込む
        const { ipcRenderer } = window.require('electron');
        console.log(`**sendRemovePauseInfo::request**`);
        const jsonText = JSON.stringify({ media: media, file: file });
        const result = await ipcRenderer.invoke('win-action', 'remove-pause-info', jsonText);
        console.log(`**sendRemovePauseInfo::result**`, result);
        return result;
    }
    async sendReadPauseInfo(media, file) {
        console.log(`**sendReadPauseInfo**`);
        if (!this.isInElectron)
            return null;
        // 【Electron環境の場合】
        // ブラウザエラーを防ぐため、この中だけで electron を読み込む
        const { ipcRenderer } = window.require('electron');
        console.log(`**sendReadPauseInfo::request**`);
        const jsonText = JSON.stringify({ media: media, file: file });
        const result = await ipcRenderer.invoke('win-action', 'read-pause-info', jsonText);
        console.log(`**sendReadPauseInfo::result**`, result);
        return result;
    }
    async sendEnumPauseInfos(media) {
        console.log(`**sendEnumPauseInfos**`);
        if (!this.isInElectron)
            return null;
        // 【Electron環境の場合】
        // ブラウザエラーを防ぐため、この中だけで electron を読み込む
        const { ipcRenderer } = window.require('electron');
        console.log(`**sendEnumPauseInfos::request**`);
        const result = await ipcRenderer.invoke('win-action', 'enum-pause-infos');
        console.log(`**sendEnumPauseInfos::result**`, result);
        return result;
    }
    async sendReadPauseFile(file) {
        console.log(`**sendReadPauseFile**`);
        if (!this.isInElectron)
            return null;
        // 【Electron環境の場合】
        // ブラウザエラーを防ぐため、この中だけで electron を読み込む
        const { ipcRenderer } = window.require('electron');
        console.log(`**sendReadPauseFile::request**`);
        const result = await ipcRenderer.invoke('win-action', 'read-pause-file', file);
        console.log(`**sendReadPauseFile::result**`, result);
        return result;
    }
    //ここからフォルダタイプ選択
    //フォルダタイプ選択のオプションUI（ツールチップUIで作成）
    folderTypeToolTip = null; //フォルダタイプ選択
    folderTypeToolTipTitle = "フォルダタイプ選択";
    folderTypePrefix = `video-folderType`;
    folderNamePrefix = `video-folderName`;
    folderTypeSelected = ``;
    sourceInfoSelected = undefined;
    onFolderTypeChanged = async (classify, selectedKey, selectedValue, changed, rowIndex) => {
        //console.log(`onFolderTypeChanged::radio`, classify, selectedKey, selectedValue)
        const prefix = this.folderTypePrefix;
        if (!classify.startsWith(prefix))
            return;
        const key = classify.substring(prefix.length + 1);
        this.selectFolderType(key);
        this.toggleFolderTypeName();
    };
    onFolderTypeButtonClick = async (rowindex, btn, div, tbl, row, col) => {
        //console.log(`onFolderTypeButtonClick`, rowindex, btn, div, tbl, row, col)
        if (rowindex <= -1)
            return;
        let index = 1;
        let source = undefined;
        for (const [key, info] of this.videoSourceMap) {
            if (index === rowindex) {
                source = info;
                break;
            }
            index++;
        }
        switch (btn.className) {
            case this.folderSetCssClassName():
                this.sourceInfoSelected = source;
                this.toggleFolderTypeSelect();
                folderSelectSetCallback(this.onFolderTypePathSelected);
                break;
        }
    };
    onFolderTypePathSelected = async (path) => {
        if (this.sourceInfoSelected === undefined)
            return false;
        const msgbox = new EvonaMessageBox();
        msgbox.setYesNo();
        const res = await msgbox.showWait(`選択したフォルダへ置き換えますか？<br>${path}`);
        if (res === MessageBoxResultTypes.Yes) {
            this.sourceInfoSelected.url = path;
            await this.sendWriteFolderTypes();
        }
        this.toggleFolderTypeSelect();
        return true;
    };
    selectFolderType(folderType) {
        const info = this.videoSourceMap.get(folderType);
        if (info === undefined)
            return;
        const srcType = info.srcType;
        if (this.folderNameToolTip === null)
            return;
        const rows = this.folderNameToolTip.TableRows();
        if (rows === null)
            return;
        if (this.folderTypeSelected !== folderType) {
            this.folderTypeSelected = folderType;
            this.folderNameToolTip.SetActive(-1, this.folderNameCssClassName(), false);
        }
        if (this.audBtn !== null) {
            this.audBtn.style.display = folderType.startsWith(`audio`) ? `none` : ``;
        }
        for (const row of rows) {
            const rowIndex = row.rowIndex;
            row.style.display = this.folderTypeList[rowIndex] === srcType ? `` : `none`;
        }
    }
    toggleFolderTypeName(forceInvis = false) {
        if (this.folderTypeToolTip !== null && this.folderNameToolTip !== null) {
            const visible = this.folderTypeToolTip.GetVisible();
            this.folderTypeToolTip.SetVisible(forceInvis ? false : !visible);
            this.folderNameToolTip.SetVisible(visible);
        }
    }
    toggleFolderTypeSelect(forceInvis = false) {
        if (this.folderTypeToolTip !== null && this.folderNameToolTip !== null) {
            const visible = this.folderTypeToolTip.GetVisible();
            this.folderTypeToolTip.SetVisible(forceInvis ? false : !visible);
            folderSelectVisible(visible);
            const info = this.sourceInfoSelected;
            if (info !== undefined) {
                folderSelectSetRowByPath(info.url);
            }
        }
    }
    /*
    private folderTypeMap: Map<string, VideoSourceInfo> = new Map<string, VideoSourceInfo>([
        [`audio1`, { displayText: `音声再生１`, srcType: `audio1`, url: `E:/Music`, subDirs: new Array<string> }],
        [`audio2`, { displayText: `音声再生２`, srcType: `audio2`, url: `E:/Music(MP3Convert)`, subDirs: new Array<string> }],
        [`video1`, { displayText: `動画再生１`, srcType: `video1`, url: `E:/Youtube Videos`, subDirs: new Array<string> }],
        [`video2`, { displayText: `動画再生２`, srcType: `video2`, url: `E:/Youtube Videos(FromPowerDVD)`, subDirs: new Array<string> }],
    ])
    */
    videoSourceMap = new Map;
    setFolderTypeTableRow(cellIndex, rowIndex, title, opt, table) {
        const cellTitle = table.getCell(cellIndex, rowIndex);
        cellTitle.typeInfo.setLabel(title, false);
        cellTitle.className = this.folderTitleCssClassName();
        cellTitle.typeInfo.using.itemId = rowIndex + table.firstRowIndex;
        cellIndex++;
        const cellType = table.getCell(cellIndex, rowIndex);
        cellType.typeInfo.setRadio(opt);
        cellType.className = this.folderTypeCssClassName();
        cellType.typeInfo.using.itemId = rowIndex + table.firstRowIndex;
        cellIndex++;
        const setCssClassName = this.folderSetCssClassName();
        const cellSet = table.getCell(cellIndex, rowIndex);
        cellSet.typeInfo.setButton(`📁`);
        cellSet.className = setCssClassName;
        cellSet.tdName = `td_` + setCssClassName;
        cellSet.typeInfo.using.itemId = rowIndex + table.firstRowIndex;
    }
    makeFolderTypeTable() {
        //テーブル作成
        const table = new HtmlMakerTable();
        table.makeDim(3, this.videoSourceMap.size);
        //カラム定義
        let rowIndex = -1;
        for (const [key, info] of this.videoSourceMap) {
            //フォルダタイプ選択のURLの選択肢
            const folderTypes = new HtmlMakerOptionRadio();
            const typePairs = new Array;
            typePairs.push(`${info.displayText}/${key}`);
            folderTypes.selectionPair = typePairs;
            folderTypes.selectedItem = key === `audio1` ? key : ``;
            folderTypes.classify = `${this.folderTypePrefix}-${key}`;
            rowIndex++;
            const title = key.startsWith(`audio`) ? `🎧` : `🎦`;
            this.setFolderTypeTableRow(0, rowIndex, title, folderTypes, table);
        }
        //行テンプレート初期化
        table.makeRowTemplate(this.folderTableRowCssClassName());
        return table;
    }
    folderTypeCssText() {
        const url = this.folderTypeCssClassName();
        const marker = HtmlMakerCommonCss.radioBackClassMark;
        const activeText = HtmlMakerCommonCss.radioActiveKeyText;
        const btnSetName = this.folderSetCssClassName();
        const btnCss = this.commonBtnCssText();
        return `
/* タイトル */
[class*="${this.folderTitleCssClassName()}"] {
white-space: nowrap;
}
/* 右側のセルの箱（td、またはその中のdivコンテナ） */
[id*="${url}${marker}"] {
${HtmlMakerCommonCss.radioBackCssText}
width: 92%;        /* 親のツールチップの幅いっぱいに広げる */
}
/* 5つの選択肢（div）それぞれの法律 */
[id*="${url}"] {
${HtmlMakerCommonCss.radioNormCssText}
}
/* 現在選択されているアイテム（selectedItem = '1' など）が光る法律 */
[id*="${url}"].${activeText} {
${HtmlMakerCommonCss.radioActCssText}
}

/* フォルダ選択 */
[class*="${btnSetName}"] {
${btnCss}
}
[class*="${btnSetName}"]:hover {
${HtmlMakerCommonCss.btnHoverCssText}
}
`.trim();
    }
    async makeFolderTypeToolTip() {
        const toolTipName = HtmlMakerToolTipMgr.MakeUniqueName(`video`, `folderType`);
        const toolTipFind = HtmlMakerToolTipMgr.FindBy(toolTipName);
        if (toolTipFind !== null)
            return null;
        HtmlMakerToolTipMgr.Add(toolTipName);
        const toolTipNew = HtmlMakerToolTipMgr.FindBy(toolTipName);
        if (toolTipNew !== null) {
            const table = await this.makeFolderTypeTable();
            toolTipNew.name = toolTipName;
            toolTipNew.InvisibleAll();
            toolTipNew.SetTitle(this.folderTypeToolTipTitle + ``);
            toolTipNew.SetTable(table, this.folderTypeCssText());
            toolTipNew.onChangedTableSelection = this.onFolderTypeChanged;
            toolTipNew.onButtonClicked = this.onFolderTypeButtonClick;
            toolTipNew.MgrType = HtmlMakerToolTipMgrTypes.NotMgr;
            toolTipNew.heightPx = `200`;
            toolTipNew.applyCss();
            toolTipNew.Show(document.body);
            toolTipNew.SetVisible(false);
            toolTipNew.EnableEvents();
        }
        return toolTipNew;
    }
    setFolderTypeTableRowRadio(cellIndex, rowIndex, title, opt, table, titleCssClassName, optCssClassName) {
        table.getCell(cellIndex, rowIndex).typeInfo.setLabel(title, false);
        table.getCell(cellIndex, rowIndex).className = titleCssClassName;
        table.getCell(cellIndex, rowIndex).typeInfo.using.itemId = rowIndex + table.firstRowIndex;
        cellIndex++;
        const cellOpt = table.getCell(cellIndex, rowIndex);
        cellOpt.typeInfo.setRadio(opt);
        cellOpt.className = optCssClassName;
        cellOpt.typeInfo.using.itemId = rowIndex + table.firstRowIndex;
        return cellOpt;
    }
    folderTableRowCssClassName() {
        return `folderType-select-row`;
    }
    folderTitleCssClassName() {
        return `folderType-select-title`;
    }
    folderTypeCssClassName() {
        return `folderType-select-type`;
    }
    folderSetCssClassName() {
        return `folderType-select-set`;
    }
    //ここからフォルダ名選択
    audBtn = null;
    makeFolderNameActions(toolTipNew) {
        if (toolTipNew === null)
            return;
        if (toolTipNew.actDiv === null)
            return;
        const actDiv = toolTipNew.actDiv;
        const okBtnName = `${actDiv.className}-ok`;
        const okBtn = document.createElement(`button`);
        okBtn.className = okBtnName;
        okBtn.id = okBtnName;
        okBtn.innerHTML = `📁開く`;
        const audBtnName = `${actDiv.className}-audio`;
        const audBtn = document.createElement(`button`);
        audBtn.className = audBtnName;
        audBtn.id = audBtnName;
        audBtn.innerHTML = `🎦➡🎧`;
        const cancelBtnName = `${actDiv.className}-cancel`;
        const cancelBtn = document.createElement(`button`);
        cancelBtn.className = cancelBtnName;
        cancelBtn.id = cancelBtnName;
        cancelBtn.innerHTML = `❌`;
        actDiv.appendChild(okBtn);
        actDiv.appendChild(audBtn);
        actDiv.appendChild(cancelBtn);
        okBtn.addEventListener("click", this.onClickFolderNameOk);
        audBtn.addEventListener("click", this.onClickFolderNameAud);
        cancelBtn.addEventListener("click", this.onClickFolderNameCancel);
        this.audBtn = audBtn;
    }
    onClickFolderNameOk = async (event) => {
        this.toggleFolderTypeName(true);
        if (this.folderNameToolTip === null)
            return;
        const rows = this.folderNameToolTip.TableRows();
        if (rows === null)
            return;
        const fileArray = new Array;
        for (const row of rows) {
            const rowIndex = row.rowIndex;
            if (row.style.display === `none`)
                continue;
            const elems = this.folderNameToolTip.RowElems(rowIndex);
            if (elems === null)
                continue;
            const nameElem = elems.get(this.folderNameCssClassName());
            if (nameElem === undefined)
                continue;
            const isActive = this.folderNameToolTip.IsActive(nameElem);
            if (!isActive)
                continue;
            let folderName = nameElem.dataset.classify;
            if (folderName === undefined)
                continue;
            folderName = folderName.substring(this.folderNamePrefix.length + 1);
            console.log(folderName, isActive);
            await this.scanFilesByFolder(folderName, fileArray);
        }
        await this.setupVideoModePlayList(fileArray);
    };
    onClickFolderNameAud = async (event) => {
        const msgbox = new EvonaMessageBox;
        msgbox.setYesNo();
        const res = await msgbox.showWait(`音声抽出を実施しますか？`);
        switch (res) {
            case MessageBoxResultTypes.Cancel:
                return;
            case MessageBoxResultTypes.Yes:
                break;
            case MessageBoxResultTypes.No:
                return;
        }
        if (this.folderNameToolTip === null)
            return;
        const rows = this.folderNameToolTip.TableRows();
        if (rows === null)
            return;
        const fsHtmlMaker = this.fsHtmlMaker;
        const splashName = this.splashName;
        const msgElem = fsHtmlMaker.getFullScreenMsgElem(splashName);
        fsHtmlMaker.showFullScreenCss(splashName);
        for (const row of rows) {
            const rowIndex = row.rowIndex;
            if (row.style.display === `none`)
                continue;
            const elems = this.folderNameToolTip.RowElems(rowIndex);
            if (elems === null)
                continue;
            const nameElem = elems.get(this.folderNameCssClassName());
            if (nameElem === undefined)
                continue;
            const isActive = this.folderNameToolTip.IsActive(nameElem);
            if (!isActive)
                continue;
            let folderName = nameElem.dataset.classify;
            if (folderName === undefined)
                continue;
            folderName = folderName.substring(this.folderNamePrefix.length + 1);
            console.log(folderName, isActive);
            const filePathList = await this.sendScanFiles(folderName) || [];
            for (const filePath of filePathList) {
                const fileMp4 = filePath.replace(/\\/g, '/');
                if (!fileMp4.endsWith(`.mp4`))
                    continue;
                const fileMp3 = fileMp4.substring(0, fileMp4.length - 4) + `.mp3`;
                const fileMsg = fileMp4.substring(folderName.length);
                msgElem.innerHTML = `音声抽出中 [${fileMsg}] ...`;
                await this.sendAudioExtraction(fileMp4, fileMp3);
            }
        }
        fsHtmlMaker.hideFullScreenCss(splashName);
    };
    onClickFolderNameCancel = async (event) => {
        this.toggleFolderTypeName();
    };
    //フォルダ名選択のオプションUI（ツールチップUIで作成）
    folderNameToolTip = null; //フォルダ名選択
    folderNameToolTipTitle = "フォルダ選択";
    onFolderNameChanged = async (classify, selectedKey, selectedValue, changed, rowIndex) => {
        //console.log(`onFolderNameChanged::radio`, classify, selectedKey, selectedValue)
        switch (classify) {
            case `video-folderName`:
                break;
        }
    };
    makeFolderNameTable() {
        this.folderTypeList = new Array;
        //テーブル作成
        const nCol = 2;
        const table = new HtmlMakerTable();
        table.makeDim(nCol, this.titles.length);
        //カラム定義
        let rowIndex = -1;
        for (const titlePath of this.titles) {
            let match = null;
            for (const [key, info] of this.videoSourceMap) {
                if (titlePath.startsWith(info.url)) {
                    match = info;
                    //break
                }
            }
            if (match === null)
                continue;
            const key = titlePath;
            const srcType = match.srcType;
            let displayText = titlePath.substring(match.url.length + 1);
            displayText = displayText.replace(/\//g, ' > ');
            //console.log(displayText)
            //フォルダ名選択のURLの選択肢
            const folderTypes = new HtmlMakerOptionRadio();
            const typePairs = new Array;
            typePairs.push(`${displayText}/${key}`);
            const rowSelectedItems = new Array;
            //if (key === `audio1`)
            //    rowSelectedItems.push(key)
            folderTypes.selectionPair = typePairs;
            folderTypes.selectedItems = rowSelectedItems;
            folderTypes.selectType = HtmlMakerOptionItemSelectTypes.Multi;
            folderTypes.classify = `${this.folderNamePrefix}-${key}`;
            rowIndex++;
            const title = srcType.startsWith(`audio`) ? `🎧` : `🎦`;
            this.setFolderTypeTableRowRadio(0, rowIndex, title, folderTypes, table, this.folderTitleCssClassName(), this.folderNameCssClassName());
            this.folderTypeList.push(srcType);
        }
        //行テンプレート初期化
        table.makeRowTemplate(this.folderTableRowCssClassName());
        return table;
    }
    folderNameCssText(actDiv) {
        const url = this.folderNameCssClassName();
        const marker = HtmlMakerCommonCss.radioBackClassMark;
        const activeText = HtmlMakerCommonCss.radioActiveKeyText;
        let btnOptCss = ``;
        if (actDiv !== null) {
            const okBtnName = `${actDiv.className}-ok`;
            const audBtnName = `${actDiv.className}-audio`;
            const cancelBtnName = `${actDiv.className}-cancel`;
            const css = `
background: ${HtmlMakerCommonCss.normBkColor};
color: black;
border: 1px solid #777;
border-radius: 3px;
width: 80px;
height: 22px;
display: inline-flex;
align-items: center;
justify-content: center;
font-size: 14px;
padding-bottom: 4px; /* 下にパディングを入れて、文字を上に押し上げる */
cursor: pointer;
transition: background 0.2s;
`;
            btnOptCss = `
#${okBtnName} {
${css}
}
#${okBtnName}:hover {
${HtmlMakerCommonCss.btnHoverCssText}
}
#${audBtnName} {
${css}
}
#${audBtnName}:hover {
${HtmlMakerCommonCss.btnHoverCssText}
}
#${cancelBtnName} {
${css}
}
#${cancelBtnName}:hover {
${HtmlMakerCommonCss.btnHoverCssText}
}
`.trim();
        }
        return `
/* タイトル */
[class*="${this.folderTitleCssClassName()}"] {
white-space: nowrap;
}
/* 右側のセルの箱（td、またはその中のdivコンテナ） */
[id*="${url}${marker}"] {
${HtmlMakerCommonCss.radioBackCssText}
width: 320px;
}
/* 5つの選択肢（div）それぞれの法律 */
[id*="${url}"] {
${HtmlMakerCommonCss.radioNormCssText}
}
/* 現在選択されているアイテム（selectedItem = '1' など）が光る法律 */
[id*="${url}"].${activeText} {
${HtmlMakerCommonCss.radioActCssText}
}

${btnOptCss}
`.trim();
    }
    async makeFolderNameToolTip() {
        const toolTipName = HtmlMakerToolTipMgr.MakeUniqueName(`video`, `folderName`);
        const toolTipFind = HtmlMakerToolTipMgr.FindBy(toolTipName);
        if (toolTipFind !== null)
            return null;
        HtmlMakerToolTipMgr.Add(toolTipName, HtmlMakerToolTipCloseTypes.None);
        const toolTipNew = HtmlMakerToolTipMgr.FindBy(toolTipName);
        if (toolTipNew !== null) {
            const table = await this.makeFolderNameTable();
            this.makeFolderNameActions(toolTipNew);
            toolTipNew.name = toolTipName;
            toolTipNew.InvisibleAll();
            toolTipNew.SetTitle(this.folderNameToolTipTitle + ``);
            toolTipNew.SetTable(table, this.folderNameCssText(toolTipNew.actDiv));
            toolTipNew.onChangedTableSelection = this.onFolderNameChanged;
            toolTipNew.MgrType = HtmlMakerToolTipMgrTypes.NotMgr;
            toolTipNew.heightPx = `200`;
            toolTipNew.usingWordWrap = false;
            toolTipNew.applyCss();
            toolTipNew.Show(document.body);
            toolTipNew.SetVisible(false);
            toolTipNew.EnableEvents();
        }
        return toolTipNew;
    }
    folderNameCssClassName() {
        return `folderName-select-type`;
    }
    folderTypeList = new Array;
    titles = new Array;
    //ここから再生時間選択
    timeSelectCtl = null; //再生時間選択
    makeTimeSelectCtl() {
        const dlg = this.videoToolTip.dlg;
        const tsCtl = new HtmlMakerTimeSelect();
        tsCtl.setInit(0);
        const parentName = dlg.id;
        tsCtl.setListener(`${parentName}-timeSelect`, parentName, `${parentName}-timeSelect`);
        tsCtl.enableOverlay(false);
        tsCtl.applyCss();
        tsCtl.show(`0`, `0`);
        tsCtl.enableEvents(
        /*onUpAction*/
        async (ev) => {
            //console.log(`[onUpAction] ${ev.callerName} ${ev.result}`)
            if (this.getPausedCurrentTime() === -1)
                ev.cancel = true;
            const seconds = this.isInDuration(ev.result, this.getDuration());
            if (seconds === -1)
                ev.cancel = true;
            if (!ev.cancel)
                this.setCurrentTime(seconds);
        }, 
        /*onDnAction*/
        async (ev) => {
            //console.log(`[onDnAction] ${ev.callerName} ${ev.result}`)
            if (this.getPausedCurrentTime() === -1)
                ev.cancel = true;
            const seconds = this.isInDuration(ev.result, this.getDuration());
            if (seconds === -1)
                ev.cancel = true;
            if (!ev.cancel)
                this.setCurrentTime(seconds);
        }, 
        /*onApply*/
        async (ev) => {
            //console.log(`[onDnAction] ${ev.callerName} ${ev.result}`)
            if (this.getPausedCurrentTime() === -1)
                ev.cancel = true;
            const seconds = this.isInDuration(ev.result, this.getDuration());
            if (seconds === -1)
                ev.cancel = true;
            if (!ev.cancel)
                this.setCurrentTime(seconds);
        });
        this.timeSelectCtl = tsCtl;
        this.timeSelectCtl.setVisible(false);
    }
    updateTimeSelectCtl(sec) {
        if (this.timeSelectCtl !== null) {
            this.timeSelectCtl.setInit(sec);
            this.timeSelectCtl.update();
        }
    }
    //ここからプレイリスト表示
    setPlayListItems;
    setVideoPlayListItems(choiceItems) {
        let playIndex = 0;
        if (this.videoFile !== ``) {
            const itemPlay = new HtmlMakerChoiceItem();
            itemPlay.key = `playListCtl-${playIndex}`;
            itemPlay.text = `${this.videoFile} ${this.currentPlayMark}`;
            choiceItems.push(itemPlay);
        }
        for (const file of this.playList) {
            playIndex++;
            const itemMedia = new HtmlMakerChoiceItem();
            itemMedia.key = `playListCtl-${playIndex}`;
            itemMedia.text = this.fileToPlayDispText(file);
            choiceItems.push(itemMedia);
        }
    }
    makePlayListCtl() {
        const dlg = this.videoToolTip.dlg;
        const btn = this.videoListButton;
        //const btn: HTMLButtonElement = dockUI.selectedPlayer === videoElem ? optListButton! : optNextButton!
        const info = this.playListCtlVisibleInfo();
        if (this.playListCtl !== null) {
            this.playListCtl.dispose();
            if (btn !== null) {
                const htmlMaker = new HtmlMaker();
                htmlMaker.EnableElem(btn, true);
            }
        }
        const choiceItems = new Array;
        if (this.setPlayListItems !== undefined)
            this.setPlayListItems(choiceItems);
        const choice = new HtmlMakerChoice();
        choice.itemWordWrap = true;
        choice.itemWidth = 200;
        choice.twinText = `📐`;
        choice.setChoiceItems(choiceItems, HtmlMakerChoiceTwinModes.VisLast);
        choice.headerTitle = `プレイリスト`;
        choice.onCancel = this.onVideoListButtonCancel;
        choice.callerElem = btn;
        if (HtmlMakerMisc.IsEnabledElem(btn) === false)
            return;
        HtmlMakerMisc.EnableElem(btn, false);
        let left = 0;
        let top = 0;
        let beforeVisible = false;
        let toTrue = false;
        if (info !== null && info.rect !== null) {
            //left = info.rect.left
            //top = info.rect!.top
            beforeVisible = info.visble;
            toTrue = beforeVisible === false; //&& isShow === true
        }
        else {
            //const rcDlg = HtmlMakerMisc.GetRect(dlg)
            //const rcBtn = HtmlMakerMisc.GetRect(btn)
            //left = parseInt(rcBtn.left) - parseInt(rcDlg.left) - 1
            //top = parseInt(rcBtn.top) - parseInt(rcDlg.top) + parseInt(rcBtn.height)
            beforeVisible = false;
            toTrue = true;
        }
        const rcDlg = HtmlMakerMisc.GetRect(dlg);
        const rcBtn = HtmlMakerMisc.GetRect(btn);
        left = parseInt(rcBtn.left) - parseInt(rcDlg.left) - 1;
        top = parseInt(rcBtn.top) - parseInt(rcDlg.top) + parseInt(rcBtn.height);
        const parentName = dlg.id;
        choice.setListener(`${parentName}-choice`, parentName, `${parentName}-playSelect`, HtmlMakerChoiceHeaderModes.Visible);
        choice.enableOverlay(false);
        choice.applyCss();
        choice.show(`${left}`, `${top}`);
        //choice.moveLeftByWidth(parseInt(rcBtn.left) - parseInt(rcDlg.left) - 1 + parseInt(rcBtn.width))
        choice.enableEvents(
        /*onSelect*/
        async (ev) => {
            //console.log(`[onSelect] ${ev.callerName} ${ev.result}`)
            //choice.dispose()
            if (ev.result !== ``) {
                const splited = ev.result.split(`-`);
                if (splited.length >= 2) {
                    const playIndex = Number(splited[splited.length - 1]);
                    if (choice.isCallerTwin(ev.callerName)) {
                        if (this.dockUI.selectedPlayer === this.videoElem) {
                            if (playIndex !== 0) {
                                if (this.videoEditToolTip !== null) {
                                    this.resetVideoEdit();
                                    this.videoEditToolTip.SetVisible(true);
                                }
                            }
                            else {
                                if (this.videoEditToolTip !== null && !this.videoEditToolTip.GetVisible()) {
                                    this.resetVideoEdit();
                                    this.videoEditToolTip.SetVisible(true);
                                }
                            }
                        }
                    }
                    else {
                        if (this.dockUI.selectedPlayer === this.videoElem) {
                            if (playIndex !== 0) {
                                const existFile = await this.revokeSrc();
                                const videoInfo = playIndex !== 0 ? this.playList[playIndex - 1] : existFile;
                                await this.setSrc(videoInfo);
                                await this.videoElem.play();
                                console.log(`**update before**`, this.playList);
                                this.playList[playIndex - 1] = existFile;
                                console.log(`**update after** `, this.playList);
                            }
                        }
                        else {
                            this.ytDestory();
                            this.ytIndex = playIndex;
                            await this.createYtPlayer();
                            this.ytPlayListUpdate();
                        }
                    }
                }
            }
            HtmlMakerMisc.EnableElem(btn, true);
        });
        this.playListCtl = choice;
        if (toTrue) {
            HtmlMakerToolTipMgr.OnChangeVisibleTrueChoice(choice);
        }
    }
    playListCtlVisibleInfo() {
        if (this.playListCtl !== null) {
            const info = {
                visble: this.playListCtl.getVisible(),
                rect: this.playListCtl.getRect()
            };
            return info;
        }
        return null;
    }
    //ここからプレイリスト編集UI
    setPlayEditTableRow(cellIndex, rowIndex, title, url, table) {
        const titleCssClassName = this.plEditTitleCssName();
        const inputTitle = new HtmlMakerOptionInput();
        inputTitle.disableKeyDown = false;
        inputTitle.enableClicked = true;
        inputTitle.placeholder = `動画タイトル`;
        inputTitle.value = title;
        table.getCell(cellIndex, rowIndex).typeInfo.setInput(inputTitle);
        table.getCell(cellIndex, rowIndex).className = titleCssClassName;
        table.getCell(cellIndex, rowIndex).typeInfo.using.itemId = rowIndex + table.firstRowIndex;
        cellIndex++;
        const urlCssClassName = this.plEditUrlCssName();
        const inputUrl = new HtmlMakerOptionInput();
        inputUrl.disableKeyDown = false;
        inputUrl.enableClicked = true;
        inputUrl.placeholder = `動画VID`;
        inputUrl.value = url;
        table.getCell(cellIndex, rowIndex).typeInfo.setInput(inputUrl);
        table.getCell(cellIndex, rowIndex).className = urlCssClassName;
        table.getCell(cellIndex, rowIndex).typeInfo.using.itemId = rowIndex + table.firstRowIndex;
        if (this.isInElectron) {
            cellIndex++;
            const getCssClassName = this.plEditGetTitleCssName();
            table.getCell(cellIndex, rowIndex).typeInfo.setButton(`💫`);
            table.getCell(cellIndex, rowIndex).className = getCssClassName;
            table.getCell(cellIndex, rowIndex).tdName = `td_` + getCssClassName;
            table.getCell(cellIndex, rowIndex).typeInfo.using.itemId = rowIndex + table.firstRowIndex;
        }
        cellIndex++;
        const upCssClassName = this.plEditUpCssName();
        table.getCell(cellIndex, rowIndex).typeInfo.setButton(`🔼`);
        table.getCell(cellIndex, rowIndex).className = upCssClassName;
        table.getCell(cellIndex, rowIndex).tdName = `td_` + upCssClassName;
        table.getCell(cellIndex, rowIndex).typeInfo.using.itemId = rowIndex + table.firstRowIndex;
        cellIndex++;
        const dnCssClassName = this.plEditDnCssName();
        table.getCell(cellIndex, rowIndex).typeInfo.setButton(`🔽`);
        table.getCell(cellIndex, rowIndex).className = dnCssClassName;
        table.getCell(cellIndex, rowIndex).tdName = `td_` + dnCssClassName;
        table.getCell(cellIndex, rowIndex).typeInfo.using.itemId = rowIndex + table.firstRowIndex;
    }
    makePlayEditTable() {
        const nPl = 300;
        //テーブル作成
        const nCol = this.isInElectron ? 5 : 4;
        const table = new HtmlMakerTable();
        table.makeDim(nCol, nPl);
        //カラム定義
        for (let iPl = 0; iPl < nPl; iPl++) {
            let title = ``;
            let url = ``;
            if (iPl < ytInfos.length) {
                const info = ytInfos[iPl];
                title = info.title;
                url = this.ytVid(info.url);
            }
            this.setPlayEditTableRow(0, iPl, title, url, table);
        }
        //行テンプレート初期化
        table.makeRowTemplate(this.plEditTableRowCssName());
        return table;
    }
    onPlayEditActionReq = async () => {
        if (this.playEditToolTip === null)
            return;
        const rows = this.playEditToolTip.TableRows();
        if (rows === null)
            return;
        let isSaveDl = true;
        if (ElectronTools.isInElectron) {
            const msgbox = new EvonaMessageBox;
            msgbox.setYesNo();
            const saveMsg = `【はい】　　アプリフォルダへ保存　　　`
                + `<br>`
                + `【いいえ】　ダウンロードフォルダへ保存`;
            const res = await msgbox.showWait(`再生リストを保存しますか？<br>${saveMsg}`);
            switch (res) {
                case MessageBoxResultTypes.Cancel:
                    return;
                case MessageBoxResultTypes.Yes:
                    isSaveDl = false;
                    break;
                case MessageBoxResultTypes.No:
                    isSaveDl = true;
                    break;
            }
        }
        const plArray = new Array;
        for (const row of rows) {
            const texts = this.playEditToolTip.RowTexts(row);
            const info = new ytInfo;
            info.title = texts.get(this.plEditTitleCssName()) || ``;
            info.url = texts.get(this.plEditUrlCssName()) || ``;
            plArray.push(info);
        }
        const plJson = JSON.stringify(plArray, null, 2);
        if (isSaveDl) {
            const plFile = `playList.ytpl`;
            this.downloadVideoInfoFile(plFile, plJson);
            const msgbox = new EvonaMessageBox;
            await msgbox.showWait(`ダウンロードフォルダへプレイリストを保存しました。<br>${plFile}`);
            return;
        }
        const plFile = `playList.ytpl`;
        const bodyText = JSON.stringify({ file: plFile, list: plJson });
        ElectronTools.request(`saveJson`, bodyText);
        const msgbox = new EvonaMessageBox;
        await msgbox.showWait(`アプリフォルダへプレイリストを保存しました。<br>${plFile}`);
    };
    onPlayEditButtonClick = async (rowindex, btn, div, tbl, row, col) => {
        console.log(`onPlayEditButtonClick`, rowindex, btn, div, tbl, row, col);
        if (rowindex <= -1)
            return;
        switch (btn.className) {
            case this.plEditGetTitleCssName():
                this.sendGetTitle(row);
                break;
            case this.plEditUpCssName():
                this.swap(row, -1);
                break;
            case this.plEditDnCssName():
                this.swap(row, 1);
                break;
        }
    };
    swap(row, ofs) {
        if (this.playEditToolTip === null)
            return;
        const rows = this.playEditToolTip.TableRows();
        if (rows === null)
            return;
        const titleCss = this.plEditTitleCssName();
        const urlCss = this.plEditUrlCssName();
        const row2 = rows[row.rowIndex + ofs];
        const texts1 = this.playEditToolTip.RowTexts(row);
        const texts2 = this.playEditToolTip.RowTexts(row2);
        const title1 = texts1.get(titleCss) || ``;
        const url1 = texts1.get(urlCss) || ``;
        const title2 = texts2.get(titleCss) || ``;
        const url2 = texts2.get(urlCss) || ``;
        const elems1 = this.playEditToolTip.RowElems(row.rowIndex);
        const elems2 = this.playEditToolTip.RowElems(row.rowIndex + ofs);
        const title1Elem = elems1.get(titleCss) || null;
        const url1Elem = elems1.get(urlCss) || null;
        const title2Elem = elems2.get(titleCss) || null;
        const url2Elem = elems2.get(urlCss) || null;
        if (title1Elem && url1Elem && title2Elem && url2Elem) {
            title1Elem.value = title2;
            url1Elem.value = url2;
            title2Elem.value = title1;
            url2Elem.value = url1;
        }
    }
    async sendGetTitle(row) {
        if (!this.isInElectron) {
            // 【通常のブラウザ環境の場合】
            // エラーを出さずに、ブラウザ用の別の処理をするか、警告を出します
            console.log("通常のWebブラウザ環境です。Electron専用機能はスキップします。");
            //alert("この機能は、デスクトップアプリ版（Electron）でのみご利用いただけます。");
            const msgbox = new EvonaMessageBox();
            await msgbox.showWait("この機能は、デスクトップアプリ版（Electron）でのみご利用いただけます。");
            return;
        }
        const titleCss = this.plEditTitleCssName();
        const urlCss = this.plEditUrlCssName();
        const texts = this.playEditToolTip.RowTexts(row);
        const title = texts.get(titleCss) || ``;
        const url = texts.get(urlCss) || ``;
        const vid = convYtUrlPrefix(url);
        console.log(title, url, vid);
        // 【Electron環境の場合】
        // ブラウザエラーを防ぐため、この中だけで electron を読み込む
        const { ipcRenderer } = window.require('electron');
        console.log("Electron環境を検出しました。メインプロセスに合図を送ります。");
        //ipcRenderer.send('start-scraping');
        const result = await ipcRenderer.invoke('start-scraping', vid);
        console.log(`**タイトル取得結果**`, result);
        if (Array.isArray(result)) {
            const resArray = result;
            if (resArray.length >= 1) {
                const msgbox = new EvonaMessageBox();
                await msgbox.showWait(`動画タイトルを取得しました。<br>${resArray[0].title}`);
                const elems1 = this.playEditToolTip.RowElems(row.rowIndex);
                const title1Elem = elems1.get(titleCss) || null;
                title1Elem.value = resArray[0].title;
            }
        }
    }
    async makePlayEditCtlToolTip() {
        const toolTipName = HtmlMakerToolTipMgr.MakeUniqueName(`play`, `edit`);
        const toolTipFind = HtmlMakerToolTipMgr.FindBy(toolTipName);
        if (toolTipFind !== null)
            return null;
        HtmlMakerToolTipMgr.Add(toolTipName, HtmlMakerToolTipCloseTypes.InVisible);
        const toolTipNew = HtmlMakerToolTipMgr.FindBy(toolTipName);
        if (toolTipNew !== null) {
            const table = await this.makePlayEditTable();
            let uiLabelText = `プレイリスト編集`;
            toolTipNew.name = toolTipName;
            toolTipNew.SetTitle(uiLabelText);
            toolTipNew.EnableAction(`保存`, this.onPlayEditActionReq);
            //toolTipNew.InvisibleAll()
            toolTipNew.VisibleCpBtn(false);
            toolTipNew.VisibleMgrBtn(false);
            toolTipNew.SetTable(table, this.playEditCssText());
            toolTipNew.heightPx = `400`;
            toolTipNew.applyCss();
            toolTipNew.MgrType = HtmlMakerToolTipMgrTypes.NotMgr;
            toolTipNew.Show(document.body); //videoElem.className
            toolTipNew.SetVisible(false);
            toolTipNew.EnableEvents();
            toolTipNew.onButtonClicked = this.onPlayEditButtonClick;
            //toolTipNew.EnableFirstVisible(onVideoOnFirstVisible)
            //toolTipNew.onChangeVisible = onVideoOnChangeVisible
            const rows = toolTipNew.TableRows();
            if (rows !== null) {
                const firstRow = toolTipNew.RowElems(rows[0].rowIndex);
                if (firstRow !== null) {
                    const elem = firstRow.get(this.plEditUpCssName());
                    if (elem !== undefined) {
                        elem.style.display = `none`;
                    }
                }
                const lastRow = toolTipNew.RowElems(rows[rows.length - 1].rowIndex);
                if (lastRow !== null) {
                    const elem = lastRow.get(this.plEditDnCssName());
                    if (elem !== undefined) {
                        elem.style.display = `none`;
                    }
                }
            }
        }
        return toolTipNew;
    }
    playEditUpdate(ytArray) {
        if (this.playEditToolTip === null)
            return;
        const rows = this.playEditToolTip.TableRows();
        if (rows === null)
            return;
        const titleCss = this.plEditTitleCssName();
        const urlCss = this.plEditUrlCssName();
        let iPl = 0;
        for (const row of rows) {
            const elems1 = this.playEditToolTip.RowElems(row.rowIndex);
            const title1Elem = elems1.get(titleCss) || null;
            const url1Elem = elems1.get(urlCss) || null;
            if (title1Elem && url1Elem) {
                if (iPl < ytArray.length) {
                    title1Elem.value = ytArray[iPl].title;
                    url1Elem.value = this.ytVid(ytArray[iPl].url); //ytArray[iPl].url
                }
                else {
                    title1Elem.value = ``;
                    url1Elem.value = ``;
                }
            }
            iPl++;
        }
    }
    playEditCssText() {
        const btnUpName = this.plEditUpCssName();
        const btnDnName = this.plEditDnCssName();
        const btnCss = this.commonBtnCssText();
        return `
[class*="${btnUpName}"] {
${btnCss}
}
[class*="${btnUpName}"]:hover {
${HtmlMakerCommonCss.btnHoverCssText}
}
[class*="${btnDnName}"] {
${btnCss}
}
[class*="${btnDnName}"]:hover {
${HtmlMakerCommonCss.btnHoverCssText}
}
`.trim();
    }
    plEditTableRowCssName() {
        return `playEdit-row`;
    }
    plEditTitleCssName() {
        return `playEdit-title`;
    }
    plEditUrlCssName() {
        return `playEdit-url`;
    }
    plEditGetTitleCssName() {
        return `playEdit-get-title`;
    }
    plEditUpCssName() {
        return `playEdit-up`;
    }
    plEditDnCssName() {
        return `playEdit-down`;
    }
    //ここからローカル動画編集UI
    startCanvasTool = null;
    endCanvasTool = null;
    startLabel = null;
    endLabel = null;
    startTime = -1;
    endTime = -1;
    startUpDn = null;
    endUpDn = null;
    onVideoEditOnFirstVisible = async () => {
        if (this.videoEditToolTip === null)
            return;
        const dlg = this.videoEditToolTip.dlg;
        const rcDlg = HtmlMakerMisc.GetRect(dlg);
        const rcSCanvas = HtmlMakerMisc.GetRect(this.startCanvasTool.canvas);
        this.startUpDn.show(`${parseInt(rcSCanvas.left) - parseInt(rcDlg.left) - 4}`, 
        //`${parseInt(rcCanvas.top) - parseInt(rcDlg.top) + parseInt(rcCanvas.height)}`
        rcDlg.height);
        const rcECanvas = HtmlMakerMisc.GetRect(this.endCanvasTool.canvas);
        this.endUpDn.show(`${parseInt(rcECanvas.left) - parseInt(rcDlg.left) - 4}`, 
        //`${parseInt(rcCanvas.top) - parseInt(rcDlg.top) + parseInt(rcCanvas.height)}`
        rcDlg.height);
    };
    onVideoEditButtonClick = async (rowindex, btn, div, tbl, row, col) => {
        //console.log(`onVideoEditButtonClick`, rowindex, btn, div, tbl, row, col)
        if (rowindex <= -1)
            return;
        switch (btn.className) {
            case this.vidEditStartBtnName():
                if (this.startCanvasTool !== null) {
                    this.startTime = this.videoElem.currentTime;
                    this.startCanvasTool.snapshotFromVideoElem(this.videoElem);
                    if (this.startLabel !== null) {
                        const stime = this.formatTimeWithMs(this.startTime * 1000);
                        this.startLabel.textContent = stime;
                    }
                }
                break;
            case this.vidEditEndBtnName():
                if (this.endCanvasTool !== null) {
                    this.endTime = this.videoElem.currentTime;
                    this.endCanvasTool.snapshotFromVideoElem(this.videoElem);
                    if (this.endLabel !== null) {
                        const etime = this.formatTimeWithMs(this.endTime * 1000);
                        this.endLabel.textContent = etime;
                    }
                }
                break;
        }
    };
    onVideoEditActionReq = async () => {
        let stime = this.formatTimeWithMs(this.startTime * 1000);
        let etime = this.formatTimeWithMs(this.endTime * 1000);
        let toFile = this.videoFile;
        const pos = toFile.lastIndexOf(`.`);
        if (pos !== -1) {
            toFile = toFile.substring(0, pos) + `_copy.mp4`;
        }
        console.log(stime, etime, toFile);
        if (this.videoFullPath.length === 0) {
            const msgbox = new EvonaMessageBox();
            await msgbox.showWait("この機能は Electron 環境でのみ動作します。");
            return;
        }
        if (this.startTime < 0 || this.endTime < 0) {
            const msgbox = new EvonaMessageBox();
            await msgbox.showWait("切り出し位置を確定してください。");
            return;
        }
        if (this.startTime > this.endTime) {
            const msgbox = new EvonaMessageBox;
            //msgbox.title = `リジューム再生しますか？`
            //msgbox.btnYes = `再生`
            //msgbox.btnNo = `閉じる`
            msgbox.setYesNo();
            const res = await msgbox.showWait(`切り出し範囲が逆転しています。<br>このまま続行していいですか？`);
            switch (res) {
                case MessageBoxResultTypes.Yes:
                    const temp = stime;
                    stime = etime;
                    etime = temp;
                    break;
                case MessageBoxResultTypes.No:
                    return;
            }
        }
        if (pos !== -1) {
            toFile = toFile.substring(0, pos) + `_copy_${stime}.mp4`;
        }
        const fsHtmlMaker = this.fsHtmlMaker;
        const splashName = this.splashName;
        const msgElem = fsHtmlMaker.getFullScreenMsgElem(splashName);
        fsHtmlMaker.showFullScreenCss(splashName);
        msgElem.innerHTML = `切り出し中 [${toFile}] ...`;
        const bodyText = JSON.stringify({ file: this.videoFullPath, stime: stime, etime: etime, toFile: toFile });
        await ElectronTools.request(`mp4_splice`, bodyText);
        fsHtmlMaker.hideFullScreenCss(splashName);
    };
    makeVideoEditTable() {
        //テーブル作成
        const nCanvas = 2;
        const nCol = 2;
        const table = new HtmlMakerTable();
        table.makeDim(nCol, nCanvas);
        //カラム定義
        let rowIndex = 0;
        let cellIndex = 0;
        const startCanvasClassName = this.vidEditStartCanvasName();
        table.getCell(cellIndex, rowIndex).typeInfo.setPlain(``);
        table.getCell(cellIndex, rowIndex).className = startCanvasClassName;
        table.getCell(cellIndex, rowIndex).tdName = `td_` + startCanvasClassName;
        table.getCell(cellIndex, rowIndex).typeInfo.using.itemId = rowIndex + table.firstRowIndex;
        cellIndex++;
        const endCanvasClassName = this.vidEditEndCanvasName();
        table.getCell(cellIndex, rowIndex).typeInfo.setPlain(``);
        table.getCell(cellIndex, rowIndex).className = endCanvasClassName;
        table.getCell(cellIndex, rowIndex).tdName = `td_` + endCanvasClassName;
        table.getCell(cellIndex, rowIndex).typeInfo.using.itemId = rowIndex + table.firstRowIndex;
        rowIndex = 1;
        cellIndex = 0;
        const startBtnClassName = this.vidEditStartBtnName();
        table.getCell(cellIndex, rowIndex).typeInfo.setButton(`開始位置`);
        table.getCell(cellIndex, rowIndex).className = startBtnClassName;
        table.getCell(cellIndex, rowIndex).tdName = `td_` + startBtnClassName;
        table.getCell(cellIndex, rowIndex).typeInfo.using.itemId = rowIndex + table.firstRowIndex;
        cellIndex++;
        const endBtnClassName = this.vidEditEndBtnName();
        table.getCell(cellIndex, rowIndex).typeInfo.setButton(`終了位置`);
        table.getCell(cellIndex, rowIndex).className = endBtnClassName;
        table.getCell(cellIndex, rowIndex).tdName = `td_` + endBtnClassName;
        table.getCell(cellIndex, rowIndex).typeInfo.using.itemId = rowIndex + table.firstRowIndex;
        //行テンプレート初期化
        table.makeRowTemplate(this.vidEditTableRowCssName());
        return table;
    }
    makeVideoEditCanvas(toolTipNew) {
        const tds = toolTipNew.RowTds(0);
        if (tds === null)
            return;
        const canvasStartName = this.vidEditStartCanvasName();
        const canvasEndName = this.vidEditEndCanvasName();
        const tdStart = tds.get(`td_` + canvasStartName);
        if (tdStart === undefined)
            return;
        const tdEnd = tds.get(`td_` + canvasEndName);
        if (tdEnd === undefined)
            return;
        const btnStart = document.createElement(`button`);
        btnStart.textContent = `00:00:00`;
        btnStart.style.position = `absolute`;
        btnStart.style.left = `6px`;
        const btnEnd = document.createElement(`button`);
        btnEnd.textContent = `00:00:00`;
        btnEnd.style.position = `absolute`;
        btnEnd.style.left = `140px`;
        const startCanvasTool = new HtmlMakerCanvasTool();
        const startCanvas = startCanvasTool.create2dContext();
        startCanvas.className = canvasStartName;
        startCanvas.id = canvasStartName;
        startCanvas.width = 128; //videoElem.videoWidth
        startCanvas.height = 128; //videoElem.videoHeight
        const endCanvasTool = new HtmlMakerCanvasTool();
        const endCanvas = endCanvasTool.create2dContext();
        endCanvas.className = canvasEndName;
        endCanvas.id = canvasEndName;
        endCanvas.width = 128; //videoElem.videoWidth
        endCanvas.height = 128; //videoElem.videoHeight
        tdStart.appendChild(startCanvas);
        tdEnd.appendChild(endCanvas);
        tdStart.appendChild(btnStart);
        tdEnd.appendChild(btnEnd);
        this.startCanvasTool = startCanvasTool;
        this.endCanvasTool = endCanvasTool;
        this.startLabel = btnStart;
        this.endLabel = btnEnd;
    }
    formatTimeWithMs(ms) {
        const totalSeconds = Math.floor(ms / 1000);
        const hours = Math.floor(totalSeconds / 3600);
        const minutes = Math.floor((totalSeconds % 3600) / 60);
        const seconds = totalSeconds % 60;
        const milliseconds = Math.floor(ms) % 1000;
        const hh = String(hours).padStart(2, '0');
        const mm = String(minutes).padStart(2, '0');
        const ss = String(seconds).padStart(2, '0');
        const sss = String(milliseconds).padStart(3, '0');
        return `${hh}:${mm}:${ss}.${sss}`;
    }
    async makeVideoEditCtlToolTip() {
        const toolTipName = HtmlMakerToolTipMgr.MakeUniqueName(`video`, `edit`);
        const toolTipFind = HtmlMakerToolTipMgr.FindBy(toolTipName);
        if (toolTipFind !== null)
            return null;
        HtmlMakerToolTipMgr.Add(toolTipName, HtmlMakerToolTipCloseTypes.InVisible);
        const toolTipNew = HtmlMakerToolTipMgr.FindBy(toolTipName);
        if (toolTipNew !== null) {
            const table = await this.makeVideoEditTable();
            let uiLabelText = `部分切り出し`;
            toolTipNew.name = toolTipName;
            toolTipNew.SetTitle(uiLabelText);
            toolTipNew.EnableAction(`保存`, this.onVideoEditActionReq);
            //toolTipNew.InvisibleAll()
            toolTipNew.VisibleCpBtn(false);
            toolTipNew.VisibleMgrBtn(false);
            toolTipNew.SetTable(table, this.videoEditCssText());
            toolTipNew.heightPx = `400`;
            toolTipNew.applyCss();
            toolTipNew.MgrType = HtmlMakerToolTipMgrTypes.NotMgr;
            toolTipNew.Show(document.body, -80);
            toolTipNew.SetVisible(false);
            toolTipNew.EnableEvents();
            toolTipNew.EnableFirstVisible(this.onVideoEditOnFirstVisible);
            toolTipNew.onButtonClicked = this.onVideoEditButtonClick;
            this.makeVideoEditCanvas(toolTipNew);
            this.startUpDn = this.makeSeekCtl(toolTipNew, `startUpDn`, this.startCanvasTool);
            this.endUpDn = this.makeSeekCtl(toolTipNew, `endUpDn`, this.endCanvasTool);
        }
        return toolTipNew;
    }
    videoEditCssText() {
        const canvasStartName = this.vidEditStartCanvasName();
        const canvasEndName = this.vidEditEndCanvasName();
        const btnStartName = this.vidEditStartBtnName();
        const btnEndName = this.vidEditEndBtnName();
        const canvasCss = `
background: ${HtmlMakerCommonCss.normBkColor};
color: black;
border: 1px solid #777;
cursor: pointer;
transition: background 0.2s;
`;
        const btnCss = `
background: ${HtmlMakerCommonCss.normBkColor};
color: black;
border: 1px solid #777;
border-radius: 3px;
width: 100%;
height: 28px;
display: inline-flex;
align-items: center;
justify-content: center;
font-size: 14px;
padding-bottom: 4px; /* 下にパディングを入れて、文字を上に押し上げる */
cursor: pointer;
transition: background 0.2s;
`;
        return `
[class="${canvasStartName}"] {
${canvasCss}
}
[class="${canvasEndName}"] {
${canvasCss}
}
[class*="${btnStartName}"] {
${btnCss}
}
[class*="${btnStartName}"]:hover {
${HtmlMakerCommonCss.btnHoverCssText}
}
[class*="${btnEndName}"] {
${btnCss}
}
[class*="${btnEndName}"]:hover {
${HtmlMakerCommonCss.btnHoverCssText}
}
`.trim();
    }
    vidEditTableRowCssName() {
        return `videoEdit-row`;
    }
    vidEditStartCanvasName() {
        return `videoEdit-start-canvas`;
    }
    vidEditEndCanvasName() {
        return `videoEdit-end-canvas`;
    }
    vidEditStartBtnName() {
        return `videoEdit-start-btn`;
    }
    vidEditEndBtnName() {
        return `videoEdit-end-btn`;
    }
    resetVideoEdit() {
        if (this.videoEditToolTip !== null) {
            this.videoEditToolTip.SetVisible(false);
            if (this.startCanvasTool !== null)
                this.startCanvasTool.clear();
            if (this.endCanvasTool !== null)
                this.endCanvasTool.clear();
        }
    }
    //
    seekMap = new Map([
        [`10.0s`, `10000`],
        [`1.0s`, `1000`],
        [`0.5s`, `500`],
        [`0.3s`, `300`],
        [`0.1s`, `100`],
        [`-0.1s`, `-100`],
        [`-0.3s`, `-300`],
        [`-0.5s`, `-500`],
        [`-1.0s`, `-1000`],
        [`-10.0s`, `-10000`],
    ]);
    makeSeekCtl(toolTipNew, ctlName, caller) {
        let callerText = `-0.1s`;
        const pair = new Array;
        for (const [key, seek] of this.seekMap) {
            pair.push(`${key}/${seek}`);
        }
        const callerName = caller.canvas.parentElement.className; //`td_`
        const parentClassName = callerName;
        const updn = new HtmlMakerUpDown();
        updn.dir = HtmlMakerUpDownDirTypes.Horz;
        updn.valueWidth = 56;
        updn.valueFontSize = 18;
        updn.setListener(ctlName, parentClassName, callerName);
        updn.setSelectedByValue(callerText, pair);
        updn.applyCss();
        updn.show(`0`, `0`);
        updn.enableEvents(
        /*onApply*/ async (ev) => {
            console.log(`[onApply] ${ev.callerName} ${ev.result}`);
            const isStartCanvas = ev.callerName.includes(this.startCanvasTool.canvas.className);
            const updnCtl = isStartCanvas ? this.startUpDn : this.endUpDn;
            const pair = updnCtl.getValue(updnCtl.selectedIndex);
            console.log(pair);
            let seekTo = isStartCanvas ? this.startTime : this.endTime;
            if (seekTo < 0)
                seekTo = 0;
            const seekOfs = Number(pair[1]);
            this.startPauseToSeek(seekTo, seekOfs);
        }, 
        /*onUp*/ async (ev) => {
            //console.log(`[onUp] ${ev.callerName} ${ev.result}`)
        }, 
        /*onDown*/ async (ev) => {
            //console.log(`[onDown] ${ev.callerName} ${ev.result}`)
        });
        //this.enableWindowEvent()
        updn.enableOverlay(false);
        return updn;
    }
    //ここから動画再生コントロールUI
    onVideoOnFirstVisible = async () => {
        if (this.videoToolTip === null)
            return;
        const dlg = this.videoToolTip.dlg;
        const rcDlg = dlg.getBoundingClientRect();
        if (this.dockUI.selectedPlayer === this.videoElem) {
            const rcVideo = this.videoElem.getBoundingClientRect();
            dlg.style.left = `${rcVideo.left + rcDlg.width / 2 + 10}px`;
            dlg.style.top = `${rcVideo.top + 10}px`;
        }
        else {
            const rcVideo = document.getElementById(this.ytElemId).getBoundingClientRect();
            dlg.style.left = `${rcVideo.left + rcDlg.width / 2 + 10}px`;
            dlg.style.top = `${rcVideo.top + 10}px`;
            this.setPlayListItems = this.setYtPlayListItems;
            this.makePlayListCtl();
            this.ytPlayListUpdate();
            if (this.playListCtl !== null)
                this.playListCtl.setVisible(false);
            if (this.playEditToolTip !== null)
                this.playEditToolTip.SetVisible(false);
        }
        if (this.timeSelectCtl !== null) {
            const dlg = this.videoToolTip.dlg;
            const rcDlg = HtmlMakerMisc.GetRect(dlg);
            const rcCtl = this.timeSelectCtl.getRect();
            const left = (parseInt(rcDlg.width) - rcCtl.width) / 2;
            const top = parseInt(rcDlg.height);
            this.timeSelectCtl.moveTo(left, top);
        }
    };
    onVideoOnChangeVisible = async (toTrue) => {
        if (this.dockUI.selectedPlayer === this.videoElem) {
            HtmlMakerMisc.SetVisible(this.dockUI.ytPlayer, false);
        }
        else {
            HtmlMakerMisc.SetVisible(this.videoElem, false);
        }
        HtmlMakerMisc.SetVisible(this.videoOpenButton, true);
        //Ytのときだけ表示
        const visible = this.dockUI.selectedPlayer === this.dockUI.ytPlayer ? true : false;
        HtmlMakerMisc.SetVisible(this.videoEditButton, visible);
        //playEditToolTip!.SetVisible(visible)
    };
    openUI = null;
    onClickOpenBtn = async (event) => {
        if (this.isInElectron) {
            if (this.dockUI.selectedPlayer === this.videoElem) {
                this.folderTypeToolTip.SetVisible(true);
                return;
            }
        }
        if (this.openUI !== null)
            return;
        this.openUI = new FileSelect();
        if (this.dockUI.selectedPlayer === this.dockUI.ytPlayer) {
            this.openUI.accept = `.ytpl`;
            this.openUI.multiple = false;
        }
        this.openUI.onSelect = async (files) => {
            if (this.videoOpenButton === null)
                return;
            if (this.dockUI.selectedPlayer === this.videoElem) {
                await this.doDropVideoFiles(this.videoOpenButton, files);
            }
            else {
                const jsonURL = URL.createObjectURL(files[0]);
                const dataArray = await this.env.loadJson(jsonURL);
                URL.revokeObjectURL(jsonURL);
                console.log(dataArray);
                // ⚡️ 鉄壁の検査線：1件目のデータを取り出して、.ytpl 特有のプロティ（title）があるか逆引きする！
                if (Array.isArray(dataArray) && dataArray.length > 0 && !("title" in dataArray[0])) {
                    console.error("❌【防衛線発火】ファイルはJSONだけど、中身が.ytplデータじゃありません！");
                    const msgbox = new EvonaMessageBox();
                    await msgbox.showWait("選択されたファイルの形式（内容）が正しくありません。");
                    return; // 処理をここで安全にブレーキ（遮断）して、クラッシュを未然に防ぎます！
                }
                const ytArray = dataArray;
                ytInfos.splice(0, ytInfos.length);
                for (const info of ytArray) {
                    if (info.url.length === 0)
                        continue;
                    if (isYtUrlPrefix(info.url)) { }
                    else if (isYtUrlShortPrefix(info.url)) { }
                    else {
                        info.url = convYtUrlPrefix(info.url);
                    }
                    ytInfos.push(info);
                }
                this.ytFirstPlay = true;
                this.ytFirstSeek = -1;
                this.ytIndex = 0;
                this.ytDestory();
                await this.createYtPlayer();
                this.setPlayListItems = this.setYtPlayListItems;
                this.makePlayListCtl();
                this.ytPlayListUpdate();
                this.playEditUpdate(ytInfos);
            }
            this.openUI = null;
            this.unfocus();
        };
        this.openUI.onCancel = async () => {
            this.openUI = null;
            this.unfocus();
        };
        this.openUI.parentElem = this.videoOpenButton;
        this.openUI.Open();
    };
    onClickBackBtn = async (event) => {
        await this.playBack();
    };
    onClickNextBtn = async (event) => {
        if (this.dockUI.selectedPlayer === this.videoElem)
            await this.videoPlayNext();
        else
            await this.ytPlayNext();
    };
    onClickSeekBtn = async (event) => {
        if (this.timeSelectCtl === null)
            return;
        this.timeSelectCtl.setVisible(!this.timeSelectCtl.getVisible());
    };
    onClickListBtn = async (event) => {
        this.makePlayListCtl();
    };
    onClickEditBtn = async (event) => {
        if (this.playEditToolTip === null)
            return;
        const visible = this.playEditToolTip.GetVisible();
        this.playEditToolTip.SetVisible(!visible);
    };
    onVideoListButtonCancel = async (choice, callerElem) => {
        choice.dispose();
        if (callerElem !== null) {
            const htmlMaker = new HtmlMaker();
            htmlMaker.EnableElem(callerElem, true);
        }
    };
    unfocus() {
        if (document.activeElement !== null) {
            const act = document.activeElement;
            act.blur(); // フォーカスを外す
        }
        document.body.focus();
    }
    videoOpenButton = null;
    videoBackButton = null;
    videoNextButton = null;
    videoSeekButton = null;
    videoListButton = null;
    videoEditButton = null;
    makeVideoCtlBtns() {
        if (this.videoToolTip === null)
            return;
        if (this.videoToolTip.actDiv === null)
            return;
        const actDiv = this.videoToolTip.actDiv;
        const actDivParent = actDiv.parentElement;
        const openBtnName = `${actDiv.className}-open`;
        const backBtnName = `${actDiv.className}-back`;
        const nextBtnName = `${actDiv.className}-next`;
        const seekBtnName = `${actDiv.className}-seek`;
        const listBtnName = `${actDiv.className}-list`;
        const editBtnName = `${actDiv.className}-edit`;
        const openButton = document.createElement("button");
        openButton.id = openBtnName;
        openButton.className = openBtnName;
        openButton.innerHTML = FileSelect.emoji1;
        openButton.title = `FileSelect`;
        actDivParent.appendChild(openButton);
        openButton.addEventListener("click", this.onClickOpenBtn);
        const backButton = document.createElement("button");
        backButton.id = backBtnName;
        backButton.className = backBtnName;
        backButton.innerHTML = `⏮`;
        backButton.title = `Back`;
        actDivParent.appendChild(backButton);
        backButton.addEventListener("click", this.onClickBackBtn);
        const nextButton = document.createElement("button");
        nextButton.id = nextBtnName;
        nextButton.className = nextBtnName;
        nextButton.innerHTML = `⏭`;
        nextButton.title = `Next`;
        actDivParent.appendChild(nextButton);
        nextButton.addEventListener("click", this.onClickNextBtn);
        const seekButton = document.createElement("button");
        seekButton.id = seekBtnName;
        seekButton.className = seekBtnName;
        seekButton.innerHTML = `🔄`;
        seekButton.title = `Seek`;
        actDivParent.appendChild(seekButton);
        seekButton.addEventListener("click", this.onClickSeekBtn);
        const listButton = document.createElement("button");
        listButton.id = listBtnName;
        listButton.className = listBtnName;
        listButton.innerHTML = `🎦`;
        listButton.title = `PlayList`;
        actDivParent.appendChild(listButton);
        listButton.addEventListener("click", this.onClickListBtn);
        const editButton = document.createElement("button");
        editButton.id = editBtnName;
        editButton.className = editBtnName;
        editButton.innerHTML = `🎹`;
        editButton.title = `EditPlayList`;
        actDivParent.appendChild(editButton);
        editButton.addEventListener("click", this.onClickEditBtn);
        this.videoOpenButton = openButton;
        this.videoBackButton = backButton;
        this.videoNextButton = nextButton;
        this.videoSeekButton = seekButton;
        this.videoListButton = listButton;
        this.videoEditButton = editButton;
    }
    videoCtlCssText() {
        const btnOpenName = `${this.videoOpenButton.className}`;
        const btnBackName = `${this.videoBackButton.className}`;
        const btnNextName = `${this.videoNextButton.className}`;
        const btnSeekName = `${this.videoSeekButton.className}`;
        const btnListName = `${this.videoListButton.className}`;
        const btnEditName = `${this.videoEditButton.className}`;
        const btnCss = this.commonBtnCssText();
        return `
#${btnOpenName} {
${btnCss}
}
#${btnOpenName}:hover {
${HtmlMakerCommonCss.btnHoverCssText}
}
#${btnBackName} {
${btnCss}
}
#${btnBackName}:hover {
${HtmlMakerCommonCss.btnHoverCssText}
}
#${btnNextName} {
${btnCss}
}
#${btnNextName}:hover {
${HtmlMakerCommonCss.btnHoverCssText}
}
#${btnSeekName} {
${btnCss}
}
#${btnSeekName}:hover {
${HtmlMakerCommonCss.btnHoverCssText}
}
#${btnListName} {
${btnCss}
}
#${btnListName}:hover {
${HtmlMakerCommonCss.btnHoverCssText}
}
#${btnEditName} {
${btnCss}
}
#${btnEditName}:hover {
${HtmlMakerCommonCss.btnHoverCssText}
}
`.trim();
    }
    async makeVideoCtlToolTip() {
        const toolTipName = HtmlMakerToolTipMgr.MakeUniqueName(`video`, `controls`);
        const toolTipFind = HtmlMakerToolTipMgr.FindBy(toolTipName);
        if (toolTipFind !== null)
            return null;
        HtmlMakerToolTipMgr.Add(toolTipName, HtmlMakerToolTipCloseTypes.None);
        const toolTipNew = HtmlMakerToolTipMgr.FindBy(toolTipName);
        if (toolTipNew !== null) {
            this.videoToolTip = toolTipNew;
            this.makeVideoCtlBtns();
            let uiLabelText = ``;
            toolTipNew.name = toolTipName;
            toolTipNew.SetTitle(uiLabelText);
            toolTipNew.InvisibleAll();
            toolTipNew.SetMemo(``, this.videoCtlCssText());
            toolTipNew.applyCss();
            toolTipNew.MgrType = HtmlMakerToolTipMgrTypes.NotMgr;
            toolTipNew.heightPx = `100`;
            toolTipNew.Show(document.body);
            toolTipNew.SetVisible(false);
            toolTipNew.EnableEvents();
            toolTipNew.EnableFirstVisible(this.onVideoOnFirstVisible);
            toolTipNew.onChangeVisible = this.onVideoOnChangeVisible;
            this.makeTimeSelectCtl();
            this.playEditToolTip = await this.makePlayEditCtlToolTip();
            this.videoEditToolTip = await this.makeVideoEditCtlToolTip();
            this.folderTypeToolTip = await this.makeFolderTypeToolTip();
            this.folderNameToolTip = await this.makeFolderNameToolTip();
            this.selectFolderType(`audio1`);
            this.pauseToolTip = await this.makePauseToolTip();
            this.sortPauseList();
        }
        return toolTipNew;
    }
    commonBtnCssText() {
        const btnCss = `
background: ${HtmlMakerCommonCss.normBkColor};
color: black;
border: 1px solid #777;
border-radius: 3px;
width: 24px;
height: 24px;
display: inline-flex;
align-items: center;
justify-content: center;
font-size: 12px;
padding-bottom: 4px; /* 下にパディングを入れて、文字を上に押し上げる */
cursor: pointer;
transition: background 0.2s;
`.trim();
        return btnCss;
    }
    //ここからポーズ一覧UI
    selectedPauseInfo = null;
    pview = null;
    onPauseButtonClick = async (rowindex, btn, div, tbl, row, col) => {
        //console.log(`onPauseButtonClick`, rowindex, btn, div, tbl, row, col)
        this.selectedPauseInfo = null;
        if (rowindex <= -1)
            return;
        const pinfo = this.pauseList[rowindex - this.pauseToolTip.TableFirstRowIndex];
        const title = pinfo.file;
        this.selectedPauseInfo = pinfo;
        switch (btn.className) {
            case this.pausePlayCssClassName():
                const vpv = new VideoPreview();
                const html = vpv.makeHtml();
                this.pview = vpv;
                const msgbox = new EvonaMessageBox;
                msgbox.title = `リジューム再生しますか？`;
                msgbox.btnYes = `再生`;
                msgbox.btnNo = `閉じる`;
                msgbox.setYesNo();
                msgbox.onCreated = this.onPauseMsgBoxCreated;
                const res = await msgbox.showWait(`${title}<br>${html}`);
                switch (res) {
                    case MessageBoxResultTypes.Yes:
                        if (this.pview !== null) {
                            this.pview.stop();
                            this.pview = null;
                        }
                        break;
                    case MessageBoxResultTypes.No:
                        if (this.pview !== null) {
                            this.pview.stop();
                            this.pview = null;
                        }
                        break;
                }
                break;
        }
    };
    onPauseMsgBoxCreated = (elem, bodyName) => {
        //console.log(`onPauseMsgBoxCreated`, elem, bodyName)
        if (this.selectedPauseInfo === null)
            return;
        if (this.pview === null)
            return;
        const srcType = this.selectedPauseInfo.srcType;
        let mpath = ``;
        for (const [key, info] of this.videoSourceMap) {
            if (info.srcType === srcType) {
                mpath = info.url + `/${this.selectedPauseInfo.subDir}/` + this.selectedPauseInfo.file;
                break;
            }
        }
        if (mpath === ``)
            return;
        this.pview.attach();
        this.pview.start(mpath, this.selectedPauseInfo.pos);
    };
    setPauseTableRow(cellIndex, rowIndex, media, title, table) {
        const cellMedia = table.getCell(cellIndex, rowIndex);
        cellMedia.typeInfo.setLabel(media, false);
        cellMedia.className = this.pauseMediaCssClassName();
        cellMedia.typeInfo.using.itemId = rowIndex + table.firstRowIndex;
        cellIndex++;
        const cellTitle = table.getCell(cellIndex, rowIndex);
        cellTitle.typeInfo.setLabel(title, false);
        cellTitle.className = this.pauseTitleCssClassName();
        cellTitle.typeInfo.using.itemId = rowIndex + table.firstRowIndex;
        cellIndex++;
        const playCssClassName = this.pausePlayCssClassName();
        const cellPlay = table.getCell(cellIndex, rowIndex);
        cellPlay.typeInfo.setButton(`⏯`);
        cellPlay.className = playCssClassName;
        cellPlay.tdName = `td_` + playCssClassName;
        cellPlay.typeInfo.using.itemId = rowIndex + table.firstRowIndex;
        cellIndex++;
        const delCssClassName = this.pauseDelCssClassName();
        const cellDel = table.getCell(cellIndex, rowIndex);
        cellDel.typeInfo.setButton(`❌`);
        cellDel.className = delCssClassName;
        cellDel.tdName = `td_` + delCssClassName;
        cellDel.typeInfo.using.itemId = rowIndex + table.firstRowIndex;
    }
    makePauseTable() {
        const nInfo = this.pauseList.length;
        const nCol = 4;
        const table = new HtmlMakerTable();
        if (nInfo >= 1) {
            //テーブル作成
            table.makeDim(nCol, nInfo);
            //カラム定義
            let rowIndex = -1;
            for (const info of this.pauseList) {
                rowIndex++;
                let media = info.media;
                let title = info.file;
                let isVideo = media === `mp4` || media === `mp3`;
                if (isVideo) {
                    title = title.endsWith(media) ? title.substring(0, title.length - media.length - 1) : title;
                }
                else {
                    const exist = ytInfos.find(yti => this.ytVid(yti.url) === title);
                    if (exist !== undefined)
                        title = exist.title;
                }
                let posText = this.formatTimeWithMs(info.pos * 1000);
                media = isVideo ? `🎵` : `🎶`;
                title = title + `<br>` + `ポーズ位置：` + posText;
                this.setPauseTableRow(0, rowIndex, media, title, table);
            }
            //行テンプレート初期化
            table.makeRowTemplate(this.pauseTableRowCssClassName());
        }
        else {
            //テーブル作成
            table.makeDim(nCol, 1);
            this.setPauseTableRow(0, 0, ``, ``, table);
            table.makeRowTemplate(this.pauseTableRowCssClassName());
            table.clearRows();
        }
        return table;
    }
    pauseTypeCssText() {
        const btnPlayName = this.pausePlayCssClassName();
        const btnDelName = this.pauseDelCssClassName();
        const btnCss = this.commonBtnCssText();
        return `
/* タイトル */
[class*="${this.pauseTitleCssClassName()}"] {
white-space: pre-wrap;
}

/* 再生 */
[class*="${btnPlayName}"] {
${btnCss}
}
[class*="${btnPlayName}"]:hover {
${HtmlMakerCommonCss.btnHoverCssText}
}
/* 削除 */
[class*="${btnDelName}"] {
${btnCss}
}
[class*="${btnDelName}"]:hover {
${HtmlMakerCommonCss.btnHoverCssText}
}
`.trim();
    }
    async makePauseList() {
        this.pauseList = new Array;
        const pauseNames = await this.sendEnumPauseInfos(`media`);
        if (pauseNames !== null) {
            for (const name of pauseNames) {
                if (!name.endsWith(`.json`))
                    continue;
                const pathArray = name.replace(/\\/g, '/').split(`/`);
                let title = pathArray[pathArray.length - 1];
                title = title.substring(0, title.length - 5);
                const titleArray = title.split(`_`);
                let media = titleArray[0];
                const pinfo = await this.sendReadPauseFile(name);
                if (pinfo === null)
                    continue;
                pinfo.media = media;
                this.pauseList.push(pinfo);
            }
        }
    }
    pauseInfoToDisplayTexts(info) {
        let media = info.media;
        let title = info.file;
        let isVideo = media === `mp4` || media === `mp3`;
        if (isVideo) {
            title = title.endsWith(media) ? title.substring(0, title.length - media.length - 1) : title;
        }
        else {
            const exist = ytInfos.find(yti => this.ytVid(yti.url) === title);
            if (exist !== undefined)
                title = exist.title;
        }
        let posText = this.formatTimeWithMs(info.pos * 1000);
        media = isVideo ? `🎵` : `🎶`;
        title = title + `<br>` + `ポーズ位置：` + posText;
        return { media: media, title: title };
    }
    sortPauseList() {
        if (this.pauseToolTip === null)
            return;
        const sortCols = [this.pauseMediaCssClassName(), this.pauseTitleCssClassName()];
        this.pauseToolTip.Sort(sortCols);
    }
    async remakePauseList() {
        if (this.pauseToolTip === null)
            return;
        this.pauseToolTip.DeleteAll();
        await this.makePauseList();
        const nList = this.pauseList.length;
        if (nList >= 1) {
            this.pauseToolTip.AddRows(this.pauseTableRowCssClassName(), nList);
            const mediaName = this.pauseMediaCssClassName();
            const titleName = this.pauseTitleCssClassName();
            let rowIndex = -1;
            for (const info of this.pauseList) {
                rowIndex++;
                const dispTexts = this.pauseInfoToDisplayTexts(info);
                const elems = this.pauseToolTip.RowElems(rowIndex);
                if (elems !== null) {
                    const media = elems.get(mediaName);
                    const title = elems.get(titleName);
                    if (media !== undefined && title !== undefined) {
                        media.innerHTML = dispTexts.media;
                        title.innerHTML = dispTexts.title;
                    }
                }
            }
            this.sortPauseList();
        }
    }
    pauseToolTip = null; //ポーズ一覧
    pauseToolTipTitle = "ポーズ一覧";
    pauseList = new Array;
    async makePauseToolTip() {
        const toolTipName = HtmlMakerToolTipMgr.MakeUniqueName(`video`, `pauseInfo`);
        const toolTipFind = HtmlMakerToolTipMgr.FindBy(toolTipName);
        if (toolTipFind !== null)
            return null;
        HtmlMakerToolTipMgr.Add(toolTipName);
        const toolTipNew = HtmlMakerToolTipMgr.FindBy(toolTipName);
        if (toolTipNew !== null) {
            await this.makePauseList();
            const table = await this.makePauseTable();
            toolTipNew.name = toolTipName;
            toolTipNew.InvisibleAll();
            toolTipNew.SetTitle(this.pauseToolTipTitle + ``);
            toolTipNew.SetTable(table, this.pauseTypeCssText());
            //toolTipNew.onChangedTableSelection = this.onFolderTypeChanged
            toolTipNew.onButtonClicked = this.onPauseButtonClick;
            toolTipNew.MgrType = HtmlMakerToolTipMgrTypes.NotMgr;
            toolTipNew.heightPx = `200`;
            toolTipNew.applyCss();
            toolTipNew.Show(document.body);
            toolTipNew.SetVisible(false);
            toolTipNew.EnableEvents();
        }
        return toolTipNew;
    }
    pauseTableRowCssClassName() {
        return `pause-select-row`;
    }
    pauseMediaCssClassName() {
        return `pause-select-media`;
    }
    pauseTitleCssClassName() {
        return `pause-select-title`;
    }
    pausePlayCssClassName() {
        return `pause-select-play`;
    }
    pauseDelCssClassName() {
        return `pause-select-del`;
    }
    /*YouTube再生（iframe）
    const iframeElem = document.createElement(`iframe`)
    const iframeCssName = `youtube-test`
    iframeElem.className = iframeCssName
    iframeElem.id = iframeCssName
    iframeElem.style.display = ``   //none
    iframeElem.style.width = `100vw`
    iframeElem.style.height = `100vh`
    iframeElem.src = `https://youtube.com/embed/_ey15xZIZxw`
    iframeElem.title = "YouTube video player"
    iframeElem.frameBorder = "0"
    iframeElem.allow = "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
    iframeElem.allowFullscreen = true
    document.body.appendChild(iframeElem)
    */
    /*YouTube再生（YouTube API） */
    ytVid(url) {
        if (isYtUrlShortPrefix(url)) {
            url = convYtUrlShortPrefix(url);
            return url;
        }
        const pos = url.indexOf(`?v=`);
        if (pos === -1)
            return ``;
        return url.substring(pos + 3);
    }
    /*
    for (const info of ytInfos) {
        console.log(ytVid(info.url))
    }
    */
    //YouTube再生（YouTube API）
    ytElemId = 'youtube-player'; //このdivを利用して再生動画を表示
    setupYtPlayer() {
        // 1. すでに画面に同じIDのdivがない場合だけ作成して追加する
        if (!document.getElementById(this.ytElemId)) {
            const placeholderDiv = document.createElement('div');
            placeholderDiv.id = this.ytElemId;
            placeholderDiv.style.display = 'none';
            placeholderDiv.style.width = '100vw';
            placeholderDiv.style.height = '100vh';
            //placeholderDiv.style.position = `fixed` //これを入れないとなぜか「ポインタ<div>」が下に表示される
            document.body.appendChild(placeholderDiv);
            this.dockUI.ytElemId = this.ytElemId;
            this.dockUI.ytPlayer = placeholderDiv;
        }
        // 2. YouTube APIのスクリプトを動的に読み込む
        const ytApiScrElem = document.createElement('script');
        ytApiScrElem.src = 'https://youtube.com/iframe_api'; // ← ここを正しく修正しました
        document.head.appendChild(ytApiScrElem);
        // 3. APIの準備が完了したときに自動的に呼ばれる関数
        window.onYouTubeIframeAPIReady = () => {
            console.log('APIの初期化が始まりました');
            this.dockUI.ytStartPlay = this.createYtPlayer;
            switch (this.env.action) {
                case EvonaActions.YtPlay:
                    this.dockUI.selectYtPlay();
                    break;
            }
        };
    }
    // YouTubeプレイヤー本体（再生と終了イベント待ち）
    ytFirstPlay = true;
    ytFirstSeek = -1;
    ytIndex = 0;
    ytPlayer = null;
    async createYtPlayer() {
        if (ytInfos.length === 0) {
            const msgbox = new EvonaMessageBox;
            await msgbox.showWait(`「${FileSelect.emoji1}」をタップしてプレイリストを選択してください。`);
            return;
        }
        if (this.ytFirstPlay) {
            this.ytFirstPlay = false;
            /*保留
            const currentPlayText = await ClipboardHelper.get()
            if (currentPlayText !== null && currentPlayText !== ``) {
                const currentPlay = currentPlayText?.split(`\t`)
                if (currentPlay.length === 2) {
                    const currentTitle = currentPlay[0]
                    let currentTime = isNaN(Number(currentPlay[1])) ? 0 : Number(currentPlay[1])
                    const exist = ytInfos.find(info => info.title === currentTitle)
                    if (exist !== undefined) {
                        const parentClassName = this.ytElemId
                        const msgbox = new EvonaMessageBox
                        msgbox.setParent(parentClassName)
                        msgbox.setYesNo()
                        let res: MessageBoxResultType = MessageBoxResultTypes.None
                        res = await msgbox.showWait(`${currentTitle}<br>続きを再開しますか？`)
                        if (res === MessageBoxResultTypes.Yes) {
                            this.ytFirstSeek = currentTime
                            this.ytIndex = ytInfos.findIndex(info => info.title === currentTitle)
                        }
                    }
                }
            }
            */
        }
        const info = ytInfos[this.ytIndex];
        const vid = this.ytVid(info.url);
        this.ytPlayer = new YT.Player(this.ytElemId, {
            width: '100%',
            height: '100%',
            videoId: vid, // 動画IDを指定（例：'_ey15xZIZxw'）
            playerVars: {
                playsinline: 1,
                // 自動再生（テスト時はミュートとセットにすると確実です）
                autoplay: 1,
                mute: 0
            },
            events: {
                onReady: async () => {
                    console.log('YouTubeプレイヤーの準備が完了し、動画が表示されました！');
                    await this.sendSetTitle();
                    const resumeInfo = await this.sendReadPauseInfo(`yt`, vid);
                    if (resumeInfo !== null) {
                        const match = ytInfos.find(info => this.ytVid(info.url) === vid);
                        const title = match !== undefined ? match.title : `*unknown*`;
                        const playPos = await this.isResumePlay(resumeInfo, title);
                        this.ytFirstSeek = playPos;
                    }
                    else {
                        this.ytFirstSeek = 0;
                    }
                    if (this.ytFirstSeek > 0) {
                        this.ytPlayer.seekTo(this.ytFirstSeek, true);
                        this.ytFirstSeek = -1;
                    }
                    this.ytPlayer.playVideo();
                    this.updateTimeSelectCtl(this.ytFirstSeek !== -1 ? this.ytFirstSeek : 0);
                },
                onStateChange: async (event) => {
                    //console.log('現在の状態コード:', event.data);
                    switch (event.data) {
                        case 0: //再生終了：YT.PlayerState.ENDED
                            console.log('動画の再生が終了しました！');
                            await this.sendRemovePauseInfo(`yt`, vid);
                            await this.ytPlayNext();
                            break;
                        case 2: //一時停止：YT.PlayerState.PAUSED
                            const pauseTime = this.ytPlayer.getCurrentTime();
                            const duration = this.ytPlayer.getDuration();
                            const yti = ytInfos[this.ytIndex];
                            //const res = await ClipboardHelper.put(`${yti.title}\t${pauseTime}`)
                            await this.sendWritePauseInfo(`yt`, `yt`, `yt`, vid, pauseTime, duration);
                            this.updateTimeSelectCtl(pauseTime);
                            break;
                    }
                }
            }
        });
    }
    ytDestory() {
        if (this.ytPlayer !== null) {
            this.ytPlayer.destroy();
            this.ytPlayer = null;
        }
    }
    async ytPlayNext() {
        this.ytDestory();
        this.ytIndex++;
        if (this.ytIndex < ytInfos.length) {
            await this.createYtPlayer();
            this.ytPlayListUpdate();
        }
    }
    ytPlayListUpdate() {
        if (this.playListCtl !== null) {
            const texts = new Array;
            let playIndex = -1;
            for (const info of ytInfos) {
                playIndex++;
                if (this.ytIndex === playIndex) {
                    texts.push(`${info.title} ${this.currentPlayMark}`);
                }
                else {
                    texts.push(`${info.title}`);
                }
                this.playListCtl.UpdateItems(texts);
                this.playListCtl.scroll(this.ytIndex);
            }
        }
    }
    setYtPlayListItems(choiceItems) {
        let playIndex = -1;
        for (const info of ytInfos) {
            playIndex++;
            const itemMedia = new HtmlMakerChoiceItem();
            itemMedia.key = `${info.url}-${playIndex}`;
            itemMedia.text = info.title; //`${info.title} ${this.currentPlayMark}`
            choiceItems.push(itemMedia);
        }
    }
}
export class VideoSourceInfo {
    srcType = ``;
    displayText = ``;
    url = ``;
    subDirs = new Array;
}
// --------------------------------------------------
//# sourceMappingURL=VideoPlayer.js.map
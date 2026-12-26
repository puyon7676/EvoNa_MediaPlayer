// main.js (メインプロセス)
const { app, BrowserWindow, session, ipcMain } = require('electron')
const path = require('path') // ★ ファイルパスを扱うNode.jsのモジュール
const fs = require('fs')
const { exec } = require('child_process');
const { execSync } = require('child_process');
const { spawn } = require('child_process');
const { spawnSync } = require('child_process');
const { dir } = require('console');

const { execFile } = require('child_process');
const { promisify } = require('util');
const execFileAsync = promisify(execFile);

// 指定したミリ秒（ms）だけ処理を一時停止させるお守り関数
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// 引数を解析して action を探す
const args = process.argv.slice(process.defaultApp ? 2 : 1)
let argAct = null   //初期値は null や空文字にしておく
let argMedia = null

args.forEach(arg => {
  if (arg.startsWith('--action=')) {
    argAct = arg.replace('--action=', '')
  }
  if (arg.startsWith('--media=')) {
    //VideoPlay指定の場合の指定：--media="video2!folder1;folder2"
    argMedia = arg.replace('--media=', '')
  }
})

// ⚡️ 鉄壁の防衛線：アプリが読み書きする共通金庫（UserData）を、起動元のフォルダ固有の場所に強制隔離する！
let cache = '.electron_userdata'
if (argAct) {
  cache = cache + '.' + argAct
}
app.setPath('userData', path.join(app.getAppPath(), cache));

// 保存先のパスを決定する関数
function getStoragePath() {
  const localPath = path.join(__dirname, 'window-settings.json')
  
  try {
    // 1. __dirname への書き込み権限（W_OK）があるか検証
    // ※まだファイルがない場合は、親フォルダである __dirname 自体の書き込み権限を調べます
    fs.accessSync(__dirname, fs.constants.W_OK)
    
    // 権限があれば、明示的にローカルパスを採用
    console.log(`[保存先決定] アプリフォルダへの書き込みが可能です。保存先: ${localPath}`)
    return localPath

  } catch (err) {
    // 2. 権限がない（Program Files等にあり書き込めない）場合のフォールバック
    const fallbackPath = path.join(app.getPath('userData'), 'window-settings.json')
    
    console.warn(`[警告] アプリフォルダへの書き込み権限がありません（読み取り専用環境など）。`)
    console.warn(`[保存先決定] 安全なユーザーデータ領域へ保存します。保存先: ${fallbackPath}`)
    return fallbackPath
  }
}

// 起動時に一回だけチェックしてパスを確定させる
const configFilePath = getStoragePath()
let mainWin = null
let mainWinTitle = ``

function createWindow () {
  // 設定の読み込み
  let windowState = {
    width: 800, height: 600,
    x: undefined, y: undefined,
    isMaximized: false // ★ 最大化していたかのフラグを追加
  }
  try {
    if (fs.existsSync(configFilePath)) {
      const savedState = JSON.parse(fs.readFileSync(configFilePath, 'utf-8'))
      windowState = { ...windowState, ...savedState }
    }
  } catch (err) {
    console.error('設定ファイルの読み込みに失敗しました:', err)
  }

  const win = new BrowserWindow({
    width: 800,
    height: 600,
    show: false,  // ★ 状態を綺麗に復元するため、最初は非表示にするのが定石です
    x: windowState.x,
    y: windowState.y,
    webPreferences: {
      // 画面側(renderer.js)で require('electron') を使えるようにする設定
      nodeIntegration: true,
      contextIsolation: false
    }
  })

   // ★ 修正版：urlsプロパティにワイルドカードを指定します
  const filter = {
    urls: ['*://*/*'] 
  }

  session.defaultSession.webRequest.onBeforeSendHeaders(filter, (details, callback) => {
    // リクエスト先のURLに「youtube.com」または「youtube-nocookie.com」が含まれているか判定
    if (details.url.includes('youtube.com') || details.url.includes('youtube-nocookie.com')) {
      // 有効なWebサイトからのアクセスであるとYouTube側に認識させる
      details.requestHeaders['Referer'] = 'https://localhost/' 
      details.requestHeaders['Referrer-Policy'] = 'strict-origin-when-cross-origin'
    }
    
    callback({ cancel: false, requestHeaders: details.requestHeaders })
  })
  // ★ ここまで

  //win.loadURL('http://localhost:8000/') // 任意のWebページ
  //win.loadURL('file://E:\\nodejs\\Elec01\\index.html') // 任意のWebページ
  //win.loadFile(path.join(__dirname, 'index.html'))

  // ★ 条件によって第2引数を変える（またはオプションを組み立てる）
  const loadOptions = {}
  if (argAct) {
    loadOptions.query = { action: argAct }
    if (argMedia) {
      loadOptions.query.media = argMedia
    }
  }
  console.log(loadOptions)
  // argAct が無ければ loadOptions は空の {} になり、クエリ無しで読み込まれます
  win.loadFile(path.join(__dirname, 'index.html'),
      Object.keys(loadOptions).length > 0 ? loadOptions : undefined)


  // 【復元】もし前回最大化されていたら、画面を表示する前に最大化する
  if (windowState.isMaximized) {
    win.maximize()
  }
  // 準備ができたら画面を表示（これにより一瞬サイズが変わるチラつきを防げます）
  win.once('ready-to-show', () => {
    win.show()
  })


  // ページが完全に読み込まれたらタグを走査
  win.webContents.on('did-finish-load', async () => {
    try {
      console.log('did-finish-load called !', argAct)
      //app.quit()
      mainWin = win
      mainWinTitle = win.getTitle()
      console.log(mainWinTitle)

    } catch (err) {
      console.error('スクリプトの実行に失敗しました:', err)
      //app.quit()
    }
  })

  // ウィンドウが閉じられる瞬間に現在の位置とサイズを保存
  win.on('close', () => {
    // 現在最大化されているかどうかを取得 (true / false)
    const isMaximized = win.isMaximized()
    let bounds;
    if (isMaximized) {
      // ★ 最大化している場合は、最大化する前の「通常のサイズ・位置」を取得する！
      bounds = win.getNormalBounds()
    } else {
      // 通常状態なら、そのまま現在のサイズを取得
      bounds = win.getBounds()
    }

    try {
      //const bounds = win.getBounds()
      const stateToSave = {
        width: bounds.width,
        height: bounds.height,
        x: bounds.x,
        y: bounds.y,
        isMaximized: isMaximized // 最大化フラグも一緒に保存
      }
      fs.writeFileSync(configFilePath, JSON.stringify(stateToSave, null, 2), 'utf-8')
      console.log(`ウィンドウ位置を保存しました -> ${configFilePath}`)
    } catch (err) {
      console.error('設定ファイルの保存に失敗しました:', err)
    }
  })
}

// YouTube 動画タイトル取得：IPC通信の受け口
ipcMain.handle('start-scraping', async (event, videoId) => {
  console.log(`画面から要求を受け取りました。動画ID: ${videoId}`);

  // 新しいプロミスを作って、データが取れるまで handle 全体を待機させる
  return new Promise((resolve, reject) => {
    const scrapeWin = new BrowserWindow({ width: 1200, height: 800, show: true });
    scrapeWin.webContents.setAudioMuted(true);
    scrapeWin.loadURL(videoId);

    scrapeWin.webContents.on('did-finish-load', async () => {
      try {
        await sleep(3000);

        const script = `(() => {
            const elements = document.querySelectorAll('yt-formatted-string');
            const results = [];
            for (const el of elements) {
                const text = el.textContent ? el.textContent.trim() : '';
                if (text !== '' && el.classList.contains('ytd-watch-metadata') && el.classList.contains('style-scope'))
                    results.push({ title: text, class: el.className });
            }
            return results;
        })()`;

        const textContents = await scrapeWin.webContents.executeJavaScript(script);
        
        scrapeWin.close();
        
        // 🌟 ここで resolve(データ) を呼ぶと、これがそのまま Webアプリ側へ返ります！
        resolve(textContents); 

      } catch (err) {
        console.error(err);
        scrapeWin.close();
        reject(err); // エラーを画面側に伝える
      }
    });
  });
});

// ウィンドウ操作：IPC通信の受け口
ipcMain.handle('win-action', async (event, cmd, arg) => {
  console.log(`<win-action>要求内容`, `cmd: ${cmd}`, `arg: ${arg}`);
  switch (cmd) {
  case `set-title`:
    if (mainWin !== null) {
      mainWin.setTitle(mainWinTitle + ` : ` + arg)
      return cmdOk
    }
    break
  case `scan-drive`:
    return await scanDrv(arg)
  case `scan-dir`:
    return scanDir(arg)
  case `scan-dir-norec`:
    return scanDir_noRec(arg)
  case `scan-files`:
    return scanFiles(arg)
  case `toggle-fullscreen`:
    return toggleFullscreen(arg)
  case `audio-ext`:
    return await audioExt(arg)
  case `check-exist-poster`:
    return checkExistPoster(arg)
  case `write-gamepad-config`:
    return writeGamePadConfig(arg)
  case `write-foldertypes-config`:
    return writefolderTypeConfig(arg)
  case `write-pause-info`:
    return writePauseInfo(arg)
  case `remove-pause-info`:
    return removePauseInfo(arg)
  case `read-pause-info`:
    return readPauseInfo(arg)
  case `enum-pause-infos`:
    return enumPauseInfos(arg)
  case `read-pause-file`:
    return readPauseFile(arg)
  }
  return cmdNg
});
async function scanDrv(argNone) {
    if (process.platform === 'win32') {
      return await scanDrv_win();
    }
    else {
      return await scanDrv_mac();
    }
}
async function scanDrv_win() {
  const DRIVE_TYPES = {
    0: '不明',
    1: 'ルートディレクトリなし',
    2: 'リムーバブルディスク',
    3: 'ローカルディスク',
    4: 'ネットワークドライブ',
    5: '光学ドライブ',
    6: 'RAMディスク'
  };
  const FSO_DRIVE_TYPES = {
    0: '不明',
    1: 'リムーバブルディスク',
    2: 'ローカルディスク',
    3: 'ネットワークドライブ',
    4: '光学ドライブ',
    5: 'RAMディスク'
  };
  const vbsPath = path.join(importerTools, `get-drives-FSO.vbs`);

  try {
    const { stdout } = await execFileAsync('cscript.exe', [
      '//Nologo', // バナー表示を消す
      vbsPath
    ], {
      windowsHide: true
    });

    if (!stdout.trim()) return [];

    const drives = JSON.parse(stdout);
    const driveMap = drives.map(d => ({
      letter: d.DeviceID,
      typeCode: d.DriveType,
      typeName: FSO_DRIVE_TYPES[d.DriveType] || '不明',
      label: d.VolumeName || ''
    }));

    console.log(`🔒 scanDrv_win: [${drives}]`);
    return driveMap;

  } catch (err) {
    console.error(err);
  }
  return null
}
async function scanDrv_mac() {
  try {
    const driveMap = [];

    // 1. Mac本体のユーザーホームフォルダ（MusicやMoviesが入っている場所）を追加
    const homeDir = os.homedir(); // 例: "/Users/puyon"
    driveMap.push({
      letter: homeDir,
      typeCode: 2,
      typeName: 'ローカルディスク',
      label: 'Mac本体 (Home)'
    });

    // 2. 外付けSSDやUSBメモリ（/Volumes 配下）をスキャンして追加
    const volumesDir = '/Volumes';
    if (fs.existsSync(volumesDir)) {
      const entries = fs.readdirSync(volumesDir, { withFileTypes: true });
      for (const entry of entries) {
        // Macintosh HD（システム本体）と隠しファイルは除外
        if (entry.name === 'Macintosh HD' || entry.name.startsWith('.')) continue;

        const fullPath = path.join(volumesDir, entry.name);
        driveMap.push({
          letter: fullPath, // 例: "/Volumes/SSD-PUTA"
          typeCode: 1,
          typeName: 'リムーバブルディスク',
          label: entry.name // 例: "SSD-PUTA"
        });
      }
    }

    return driveMap;
  } catch (err) {
    console.error(err);
  }
  return null;
}
function scanDir(argDir) {
  try {
    const result = [];

    // 該当ディレクトリ配下（自身＋全下層）にファイルが1つでも存在するか判定する再帰関数
    function hasAnyFile(currentDir) {
      //const entries = fs.readdirSync(currentDir, { withFileTypes: true });
      let entries = null
      try {
        entries = fs.readdirSync(currentDir, { withFileTypes: true });
      } catch (err) {
        console.error(err);
        return false
      }

      let foundFile = false;

      for (const entry of entries) {
        const fullPath = path.join(currentDir, entry.name);

        if (entry.isFile()) {
          foundFile = true;
        } else if (entry.isDirectory()) {
          // 下層フォルダを探索し、そこにファイルがあればこの親フォルダも「ファイルあり」とみなす
          const subHasFile = hasAnyFile(fullPath);
          if (subHasFile) {
            result.push(fullPath); // 条件を満たした下層フォルダをリストに追加
            foundFile = true;
          }
        }
      }

      return foundFile;
    }

    hasAnyFile(argDir);

    console.log(`🔒 scanDir: [${result.length}]`);
    return result
  } catch (err) {
    console.error(err);
  }
  return null
}
function scanDir_noRec(argDir) {
  try {
    let result = [];
    let temp = [];

    // 該当ディレクトリ配下（自身＋全下層）にファイルが1つでも存在するか判定する再帰関数
    function hasAnyFile(currentDir) {
      //const entries = fs.readdirSync(currentDir, { withFileTypes: true });
      let entries = null
      try {
        entries = fs.readdirSync(currentDir, { withFileTypes: true });
      } catch (err) {
        console.error(err);
        return false
      }

      let foundFile = false;

      for (const entry of entries) {
        const fullPath = path.join(currentDir, entry.name);

        if (entry.isFile()) {
          foundFile = true;
        } else if (entry.isDirectory()) {
          temp.push(fullPath); // 条件を満たした下層フォルダをリストに追加
        }
      }

      return foundFile;
    }

    hasAnyFile(argDir);
    let current = temp
    for (const curDir of current) {
      temp = [];
      const hasFile = hasAnyFile(curDir);
      //if (hasFile) {
        result.push(curDir);
      //}
    }

    console.log(`🔒 scanDir_noRec: [${result.length}]`);
    return result
  } catch (err) {
    console.error(err);
  }
  return null
}
function scanDir_old(argDir) {
  try {
    const entries = fs.readdirSync(argDir, {
      recursive: true,
      withFileTypes: true,
    });

    /*
    for (const file of entries)
      console.log(file);
    */

    const dirs = entries
      .filter((entry) => entry.isDirectory())
      .map((entry) => path.join(entry.parentPath, entry.name));

    console.log(`🔒 scanDir: [${dirs.length}]`);
    return dirs
  } catch (err) {
    console.error(err);
  }
  return null
}
function scanFiles(argDir) {
  try {
    const entries = fs.readdirSync(argDir, {
      recursive: true,
      withFileTypes: true,
    });

    /*
    for (const file of entries)
      console.log(file);
    */

    const files = entries
      .filter((entry) => entry.isFile())
      .map((entry) => path.join(argDir, entry.name));

    console.log(`🔒 scanFiles: [${files.length}]`);
    return files
  } catch (err) {
    console.error(err);
  }
  return null
}
function toggleFullscreen(argNone) {
  if (mainWin !== null) {
    const flag = mainWin.isFullScreen()
    mainWin.setFullScreen(!flag)
    console.log(`--> `, `flag: ${flag} -> ${!flag}`);
    return cmdOk
  }
  return cmdNg
}
async function audioExt(argFiles) {
  const parsed = JSON.parse(argFiles);
  const mp4 = parsed.fileMp4 || ``;
  const mp3 = parsed.fileMp3 || ``;
  if (mp4.length === 0) {
    console.error('入力ファイル名の指定が不正です')
    return cmdNg
  }
  if (mp3.length === 0) {
    console.error('出力ファイル名の指定が不正です')
    return cmdNg
  }
  const mp4Info = path.parse(mp4);
  const mp3dir = path.join(mp4Info.dir, `mp3converted`)
  const mp3file = path.join(mp3dir, mp4Info.name + `.mp3`);
  const jpgfile = path.join(mp3dir, mp4Info.name + `.jpg`);

  if (!fs.existsSync(mp3dir)) {
    fs.mkdirSync(mp3dir, { recursive: true });
    console.log(`-->`, `mkdir: ${mp3dir}`);
  }

  const ffmpegName = process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg';
  const ffmpegPath = path.join(importerTools, ffmpegName);
  const mp3args = [
              "-y",
              "-i",
              mp4,
              "-vn",
              mp3file
  ]
  const jpgargs = [
              "-y",
              "-i",
              mp4,
              "-ss",
              "00:00:05",
              "-frames:v",
              "1",
              jpgfile
  ]
  console.log(`-->`, `✂ 【audioExt】コマンド名　　: [${ffmpegPath}]`);
  console.log(`-->`, `✂ 【audioExt】入力ファイル名: [${mp4}]`);
  console.log(`-->`, `✂ 【audioExt】出力ファイル名: [${mp3file}]`);

  let errCmd = await runCmd(ffmpegPath, mp3args, '音声抽出')
  if (!errCmd) {
    errCmd = await runCmd(ffmpegPath, jpgargs, 'サムネイル抽出')
  }

  console.log(`-->`, `audioExt res: ${!errCmd}`);
  return errCmd ? cmdNg : cmdOk
}
function checkExistPoster(argFiles) {
  const parsed = JSON.parse(argFiles);
  const mp4 = parsed.fileMp4 || ``;
  if (mp4.length === 0) {
    console.error('入力ファイル名の指定が不正です')
    return cmdNg;
  }
  const mp4Info = path.parse(mp4);

  let jpgfile = path.join(mp4Info.dir, mp4Info.name + `.jpg`);
  if (fs.existsSync(jpgfile)) {
    console.log(`-->`, `exist jpg : ${jpgfile}`);
    return jpgfile;
  }

  jpgfile = path.join(mp4Info.dir, `AlbumArtSmall.jpg`);
  if (fs.existsSync(jpgfile)) {
    console.log(`-->`, `exist jpg : ${jpgfile}`);
    return jpgfile;
  }

  const files = scanFiles(mp4Info.dir);
  for (const fileName of files) {
    const fileInfo = path.parse(fileName);
    if (fileInfo.ext !== `.jpg`)
      continue;
    console.log(`-->`, `exist jpg : ${fileName}`);
    return fileName;
  }

  return ""
}
const gamepadConfigFilePath = `./gamepad.config`
function writeGamePadConfig(argConfigJson) {
    try {
      fs.writeFileSync(gamepadConfigFilePath, argConfigJson, 'utf-8')
      console.log(`ゲームパッド設定を保存しました -> ${gamepadConfigFilePath}`)
    } catch (err) {
      console.error('ゲームパッド設定の保存に失敗しました:', err)
    }
}
const folderTypesConfigFilePath = `./folderTypes.config`
function writefolderTypeConfig(argConfigJson) {
    try {
      fs.writeFileSync(folderTypesConfigFilePath, argConfigJson, 'utf-8')
      console.log(`フォルダタイプ設定を保存しました -> ${folderTypesConfigFilePath}`)
    } catch (err) {
      console.error('フォルダタイプ設定の保存に失敗しました:', err)
    }
}
function getPauseInfoPath() {
  const pauseInfoDir = `pauseInfo`
  const savePath = path.join(__dirname, pauseInfoDir)
  if (fs.existsSync(savePath)) {
    try {
      // 1. 書き込み権限（W_OK）があるか検証
      fs.accessSync(savePath, fs.constants.W_OK)
      
      // 権限があれば、保存ディレクトリを採用
      console.log(`[getPauseInfoPath] 保存ディレクトリへの書き込みが可能です。保存先: ${savePath}`)
      return savePath

    } catch (err) {
      console.warn(`[getPauseInfoPath] 保存ディレクトリへの書き込み権限がありません（読み取り専用環境など）。`)
    }
  }
  else {
    try {
      // 1. 書き込み権限（W_OK）があるか検証
      fs.accessSync(__dirname, fs.constants.W_OK)
      
      // 権限があれば、保存ディレクトリを作成
      fs.mkdirSync(savePath)
      console.log(`[getPauseInfoPath] 保存ディレクトリを作成しました。保存先: ${savePath}`)
      return savePath

    } catch (err) {
      console.warn(`[getPauseInfoPath] 保存ディレクトリへの書き込み権限がありません（読み取り専用環境など）。`)
    }
  }
  return null
}
function getPauseInfoFileName(media, file, savePath) {
  if (media === `` || file === ``)
    return null

  let fileName = ``
  if (media === `yt`) {
    fileName = file
  }
  else {
    const mediaInfo = path.parse(file);
    fileName = mediaInfo.name
  }
  const pauseInfoFile = path.join(savePath, `${media}_${fileName}.json`)
  return pauseInfoFile
}
function writePauseInfo(arg) {
  const parsed = JSON.parse(arg);
  const media = parsed.media || ``;
  const srcType = parsed.srcType || ``;
  const subDir = parsed.subDir || ``;
  const file = parsed.file || ``;
  const pos = parsed.pos || -1;
  const len = parsed.len || -1;
  if (media === `` || srcType === `` || subDir === `` || file === `` || pos === -1 || len === -1)
    return cmdNg
  const savePath = getPauseInfoPath()
  if (savePath === null) return cmdNg
  let pauseInfoFile = getPauseInfoFileName(media, file, savePath)
  if (pauseInfoFile === null) return cmdNg

  const json = {file: file, srcType: srcType, subDir, subDir, pos: pos, len: len}

  try {
    fs.writeFileSync(pauseInfoFile, JSON.stringify(json, null, 2), 'utf-8')
    console.log(`ポーズ位置を保存しました -> ${pauseInfoFile}`)
    return cmdOk
  } catch (err) {
    console.error('ポーズ位置の保存に失敗しました:', err)
  }
  return cmdNg
}
function removePauseInfo(arg) {
  const parsed = JSON.parse(arg);
  const media = parsed.media || ``;
  const file = parsed.file || ``;
  const savePath = getPauseInfoPath()
  if (savePath === null) return cmdNg
  let pauseInfoFile = getPauseInfoFileName(media, file, savePath)
  if (pauseInfoFile === null) return cmdNg

  try {
    fs.unlinkSync(pauseInfoFile)
    console.log(`ポーズ位置を削除しました -> ${pauseInfoFile}`)
    return cmdOk
  } catch (err) {
    console.error('ポーズ位置の削除に失敗しました:', err)
  }
  return cmdNg
}
function readPauseInfo(arg) {
  const parsed = JSON.parse(arg);
  const media = parsed.media || ``;
  const file = parsed.file || ``;
  let result = { media: media, srcType: ``, file: file, pos: 0, len: 0 };
  const savePath = getPauseInfoPath()
  if (savePath === null) return result
  let pauseInfoFile = getPauseInfoFileName(media, file, savePath)
  if (pauseInfoFile === null) return result

  try {
    if (fs.existsSync(pauseInfoFile)) {
      result = JSON.parse(fs.readFileSync(pauseInfoFile, 'utf-8'))
    }
    else {
      console.log(`not exist`, pauseInfoFile)
    }
  } catch (err) {
    console.error('ポーズ位置の読み込みに失敗しました:', err)
  }
  return result
}
function enumPauseInfos(argNone) {
  const savePath = getPauseInfoPath()
  if (savePath === null) return null
  return scanFiles(savePath)
}
function readPauseFile(arg) {
  let file = arg
  try {
    if (fs.existsSync(file)) {
      result = JSON.parse(fs.readFileSync(file, 'utf-8'))
    }
    else {
      console.log(`not exist`, file)
    }
  } catch (err) {
    console.error('ポーズ位置の読み込みに失敗しました:', err)
  }
  return result
}

// 攻略サイトインポーター：IPC通信の受け口
const cmdOk = true
const cmdNg = false
const importerTools = path.join(app.getAppPath(), `importerTools`);
let setPath = `./`
let globalExcludeList = []; // 最初は空っぽのバニラ配列
ipcMain.handle('start-request', async (event, cmd, arg) => {
  console.log(`<start-request>要求内容`, `cmd: ${cmd}`, `arg: ${arg}`);
  switch (cmd) {
  case `setPath`:
    setPath = arg
    console.log(`-->`, `setPath      : ${setPath}`);
    console.log(`-->`, `importerTools: ${importerTools}`);
    return cmdOk

  case `getHtml`:
    return doGetHtml(arg)

  case `nunzip`:
    return doNunzip(arg)

  case `dlFiles`:
    return doDlFiles(arg)

  case `mvFiles`:
    return doMvFiles(arg)

  case `rename`:
    return doRename(arg)

  case `setExclude`:
    return doSetExclude(arg)

  case `saveJson`:
    return doSaveJson(arg)

  case `mp4_splice`:
    return await doMp4Splice(arg)

  }
  return cmdNg
});
function doGetHtml(arg) {
  //arg = `url=${targetUrl}&html=${fileName}`
  const args = arg.split(`&`)
  if (args.length !== 2) {
    console.log(`-->`, `invalid arg: ${cmdNg}`);
    return cmdNg
  }
  let url = args[0]
  let html = args[1]
  const errQuery = url.trim() === `` || html.trim() === ``;
  if (errQuery) {
    console.log(`-->`, `empty url/html: ${cmdNg}`);
    return cmdNg
  }
  const urlArray = url.split(`=`)
  const htmlArray = html.split(`=`)
  url = urlArray[1]
  html = htmlArray[1]

  let errCmd = false
  execSync(`curl -L -A "Mozilla/5.0" --ssl-no-revoke -o "${setPath}${html}" "${url}"`, (err) => {
      if (err) errCmd = true;
  });
  console.log(`-->`, `curl res: ${!errCmd}`);
  return errCmd ? cmdNg : cmdOk
}
function doNunzip(arg) {
  //arg = `zip=zipFile.zip`
  const args = arg.split(`&`)
  if (args.length !== 1) {
    console.log(`-->`, `invalid arg: ${cmdNg}`);
    return cmdNg
  }
  let zip = args[0]
  const errQuery = zip.trim() === ``;
  if (errQuery) {
    console.log(`-->`, `empty zip: ${cmdNg}`);
    return cmdNg
  }
  const zipArray = zip.split(`=`)
  zip = zipArray[1]

  let errCmd = false
  try {
    const nodejs = process.argv[0];   // 例：C:\Program Files\nodejs\node.exe
    const nunzip = path.join(importerTools, `nunzip.js`);
    const unzipDir = setPath;
    zip = path.join(setPath, zip);

    console.log(`🚀 【nunzip.js 召喚】処理を開始します。完了までホールドします...`);

    execSync(`"${nodejs}" "${nunzip}" "${zip}" "${unzipDir}"`, {
      stdio: 'inherit',
      env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' }
    });
  } catch (error) {
    console.error("❌ nunzip.jsの実行中にエラーが発生しました！", error);
    errCmd = true;
  }
  console.log(`-->`, `nunzip res: ${!errCmd}`);
  return errCmd ? cmdNg : cmdOk
}
function doDlFiles(arg) {
  //arg = `list=cmdFile.txt`
  const args = arg.split(`&`)
  if (args.length !== 1) {
    console.log(`-->`, `invalid arg: ${cmdNg}`);
    return cmdNg
  }
  let list = args[0]
  const errQuery = list.trim() === ``;
  if (errQuery) {
    console.log(`-->`, `empty list: ${cmdNg}`);
    return cmdNg
  }
  const listArray = list.split(`=`)
  list = listArray[1]

  let errCmd = false
  try {
    const nodejs = process.argv[0]; // 例：C:\Program Files\nodejs\node.exe
    const dljs = path.join(importerTools, `download.js`);
    list = path.join(setPath, list);

    console.log(`🚀 【download.js 召喚】処理を開始します。完了までホールドします...`);

    execSync(`"${nodejs}" "${dljs}" "${list}"`, {
      stdio: 'inherit',
      env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' }
    });
  } catch (error) {
    console.error("❌ download.jsの実行中にエラーが発生しました！", error);
    errCmd = true;
  }
  console.log(`-->`, `download res: ${!errCmd}`);
  return errCmd ? cmdNg : cmdOk
}
function doMvFiles(arg) {
  //arg = `ext=png&mvdir=images`
  const args = arg.split(`&`)
  if (args.length !== 2) {
    console.log(`-->`, `invalid arg: ${cmdNg}`);
    return cmdNg
  }
  let ext = args[0]
  let mvDir = args[1]
  const errQuery = ext.trim() === `` || mvDir.trim() === ``;
  if (errQuery) {
    console.log(`-->`, `empty ext/mvdir: ${cmdNg}`);
    return cmdNg
  }
  const extArray = ext.split(`=`)
  const mvdirArray = mvDir.split(`=`)
  ext = extArray[1]
  mvDir = mvdirArray[1]

  let errCmd = false
  try {
    const nodejs = process.argv[0]; // 例：C:\Program Files\nodejs\node.exe
    const mvfiles = path.join(importerTools, `mvfiles.js`);
    //mvDir = path.join(setPath, mvDir);

    const excludeArgs = globalExcludeList.join(",");
    console.log(`--> パージ対象引数: [${excludeArgs}]`);

    console.log(`🚀 【mvfiles.js 召喚】処理を開始します。完了までホールドします...`);

    execSync(`"${nodejs}" "${mvfiles}" "${setPath}" "${ext}" "${mvDir}" "${excludeArgs}"`, {
      stdio: 'inherit',
      env: { ...process.env, ELECTRON_RUN_AS_NODE: '1' }
    }); 
  } catch (error) {
    console.error("❌ mvfiles.jsの実行中にエラーが発生しました！", error);
    errCmd = true;
  }
  console.log(`-->`, `mvfiles.js res: ${!errCmd}`);
  return errCmd ? cmdNg : cmdOk
}
function doRename(arg) {
  //arg = `from=images&to=images_${nsUrl.ns}`
  const args = arg.split(`&`)
  if (args.length !== 2) {
    console.log(`-->`, `invalid arg: ${cmdNg}`);
    return cmdNg
  }
  let from = args[0]
  let to = args[1]
  const errQuery = from.trim() === `` || to.trim() === ``;
  if (errQuery) {
    console.log(`-->`, `empty from/to: ${cmdNg}`);
    return cmdNg
  }
  const fromArray = from.split(`=`)
  const toArray = to.split(`=`)
  from = fromArray[1]
  to = toArray[1]
  console.log(`-->`, `${from} -> ${to}`);

  let errCmd = false
  try {
    from = path.join(setPath, from);
    to = path.join(setPath, to);
    fs.renameSync(from, to);
  } catch (error) {
    console.error("❌ renameSyncの実行中にエラーが発生しました！", error);
    errCmd = true;
  }
  console.log(`-->`, `renameSync res: ${!errCmd}`);
  return errCmd ? cmdNg : cmdOk
}
function doSetExclude(arg) {
  //arg = `bodyText=JSON.stringify({ excludeList: excludeFiles })`
  globalExcludeList = JSON.parse(arg).excludeList || [];
  console.log(`\n🔒 【除外リスト格納】現在のブラックリスト: [${globalExcludeList.join(", ")}]`);
}
function doSaveJson(arg) {
  const parsed = JSON.parse(arg);
  const file = parsed.file || ``;
  const list = parsed.list || [];
  if (file.length === 0) {
    console.error('ファイル名の指定が不正です')
    return cmdNg
  }
  const savePath = path.join(app.getAppPath(), file);
  console.log(`-->`, `📁 【JSON保存】保存ファイル名: [${savePath}]`);
  console.log(`-->`, `📁 【JSON保存】保存リスト: [${list}]`);
  let errCmd = false
  try {
    fs.writeFileSync(savePath, list, 'utf-8')
  } catch (err) {
    console.error('JSONの保存に失敗しました:', err)
    errCmd = true;
  }
  console.log(`-->`, `doSaveJson res: ${!errCmd}`);
  return errCmd ? cmdNg : cmdOk
}
async function doMp4Splice(arg) {
  const parsed = JSON.parse(arg);
  const file = parsed.file || ``;
  const stime = parsed.stime || ``;
  const etime = parsed.etime || ``;
  const toFile = parsed.toFile || ``;
  if (file.length === 0) {
    console.error('入力ファイル名の指定が不正です')
    return cmdNg
  }
  if (stime.length === 0) {
    console.error('開始時間の指定が不正です')
    return cmdNg
  }
  if (etime.length === 0) {
    console.error('終了時間の指定が不正です')
    return cmdNg
  }
  if (toFile.length === 0) {
    console.error('出力ファイル名の指定が不正です')
    return cmdNg
  }
  const ffmpegName = process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg';
  const ffmpegPath = path.join(importerTools, ffmpegName);
  const savePath = path.join(app.getAppPath(), toFile);
  const mp4args = [
              "-y",
              "-i",
              file,
              "-ss",
              stime,
              "-to",
              etime,
              "-c",
              "copy",
              savePath
  ]
  console.log(`-->`, `✂ 【MP4Splice】コマンド名　　: [${ffmpegPath}]`);
  console.log(`-->`, `✂ 【MP4Splice】入力ファイル名: [${file}]`);
  console.log(`-->`, `✂ 【MP4Splice】開始時間　　　: [${stime}]`);
  console.log(`-->`, `✂ 【MP4Splice】終了時間　　　: [${etime}]`);
  console.log(`-->`, `✂ 【MP4Splice】出力ファイル名: [${savePath}]`);
  let errCmd = await runCmd(ffmpegPath, mp4args, 'MP4切り出し')
  console.log(`-->`, `doMp4Splice res: ${!errCmd}`);
  return errCmd ? cmdNg : cmdOk
}

async function runCmd(ffmpegPath, args, description) {
  let errCmd = false
  await new Promise((resolve, reject) => {
    try {
      const child = spawn(ffmpegPath, args)

      // 標準出力の受け取り
      child.stdout.on('data', (data) => {
        console.log(`stdout:\n${data.toString()}`);
      });
      // 標準エラー出力の受け取り
      child.stderr.on('data', (data) => {
        console.error(`stderr:\n${data.toString()}`);
      });
      // プロセス起動自体に失敗した場合のハンドリング
      child.on('error', (err) => {
        console.error('プロセス起動エラー:', err);
        resolve()
      });
      // プロセス終了時のハンドリング
      child.on('close', (code) => {
        console.log(`終了コード: ${code}`);
        if (code !== 0) {
          console.error(`${description}に失敗しました (終了コード: ${code})`);
          errCmd = true;
        }
        resolve()
      });
    } catch (err) {
      console.error(`${description}に失敗しました:`, err)
      errCmd = true;
      resolve()
    }
  });
  return errCmd
}

app.whenReady().then(createWindow)

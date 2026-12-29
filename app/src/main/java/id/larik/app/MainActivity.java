package id.larik.app;

import android.annotation.SuppressLint;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.ContentResolver;
import android.content.ContentValues;
import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.res.Configuration;
import android.graphics.Color;
import android.database.Cursor;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.provider.MediaStore;
import android.provider.OpenableColumns;
import android.util.Base64;
import android.util.Log;
import android.view.ViewGroup;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import androidx.activity.ComponentActivity;
import androidx.activity.EdgeToEdge;
import androidx.activity.OnBackPressedCallback;
import androidx.activity.result.ActivityResultLauncher;
import androidx.activity.result.PickVisualMediaRequest;
import androidx.activity.result.contract.ActivityResultContracts;
import androidx.core.content.FileProvider;
import androidx.core.graphics.Insets;
import androidx.core.view.ViewCompat;
import androidx.core.view.WindowCompat;
import androidx.core.view.WindowInsetsCompat;
import androidx.core.view.WindowInsetsControllerCompat;
import androidx.webkit.WebViewAssetLoader;
import java.io.ByteArrayInputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.Collections;
import java.util.List;
import java.util.Locale;

/** Pembungkus tipis: aplikasinya ada di web/, dimuat dari dalam APK tanpa internet. */
public class MainActivity extends ComponentActivity {
    private static final String SITE = "appassets.androidplatform.net";
    private static final String HOME = "https://" + SITE + "/";
    private WebView web;
    private FrameLayout root;
    private boolean shown, gone;
    private int back = 0xfff3f3ef;
    private String sent = "";
    private ValueCallback<Uri[]> waiting;
    private Insets bars = Insets.NONE;

    private static final String DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";

    /** Berkas .larik, PDF, atau Word yang dikirim aplikasi lain, diambil sekali oleh halaman web. */
    private volatile Uri berkas;
    private volatile boolean ada;
    /** Teks yang dibagikan dari aplikasi lain. Kosong berarti pintasan Catat ide. */
    private volatile String kata;

    private final ActivityResultLauncher<PickVisualMediaRequest> foto =
            registerForActivityResult(new ActivityResultContracts.PickVisualMedia(), this::deliver);
    private final ActivityResultLauncher<PickVisualMediaRequest> fotoBanyak =
            registerForActivityResult(new ActivityResultContracts.PickMultipleVisualMedia(), this::deliverAll);
    private final ActivityResultLauncher<String[]> dokumen =
            registerForActivityResult(new ActivityResultContracts.OpenDocument(), this::deliver);

    /** Berkas yang terakhir dipilih. WebView kadang menolak membacanya, jadi halaman web bisa memintanya lewat sini. */
    private volatile Uri[] dipilih = {};

    private void deliver(Uri u) { deliverAll(u == null ? null : Collections.singletonList(u)); }

    private void deliverAll(List<Uri> u) {
        ValueCallback<Uri[]> to = waiting;
        waiting = null;
        if (u != null) dipilih = u.toArray(new Uri[0]);
        if (to != null) to.onReceiveValue(u == null || u.isEmpty() ? null : dipilih);
    }

    private void take(Intent i) {
        if (i == null || (i.getFlags() & Intent.FLAG_ACTIVITY_LAUNCHED_FROM_HISTORY) != 0) return;
        try {
            if ("id.larik.app.IDE".equals(i.getAction())) { kata = ""; return; }
            Uri u = null;
            if (Intent.ACTION_VIEW.equals(i.getAction())) u = i.getData();
            else if (Intent.ACTION_SEND.equals(i.getAction())) u = i.getParcelableExtra(Intent.EXTRA_STREAM);
            if (u == null && Intent.ACTION_SEND.equals(i.getAction())) {
                CharSequence t = i.getCharSequenceExtra(Intent.EXTRA_TEXT);
                if (t != null && t.toString().trim().length() > 0) kata = t.toString();
                return;
            }
            if (u == null || !"content".equals(u.getScheme())) return;
            berkas = u;
            ada = true;
        } catch (RuntimeException e) { Log.w("Larik", "kiriman tidak terbaca", e); }
    }

    @Override public void onNewIntent(Intent i) {
        super.onNewIntent(i);
        take(i);
        web.evaluateJavascript("window.larikMasuk&&App.siap&&larikMasuk()", null);
    }

    private WebResourceResponse serve(Uri u) {
        try {
            InputStream in = u == null ? null : getContentResolver().openInputStream(u);
            if (in != null) return new WebResourceResponse("application/octet-stream", null, in);
        } catch (IOException | RuntimeException e) { Log.w("Larik", "tidak bisa membuka kiriman", e); }
        return new WebResourceResponse("text/plain", "utf-8", 404, "Tidak ada", Collections.<String, String>emptyMap(), new ByteArrayInputStream(new byte[0]));
    }

    @SuppressLint("SetJavaScriptEnabled")
    @Override
    protected void onCreate(Bundle state) {
        EdgeToEdge.enable(this);
        super.onCreate(state);
        if (state == null) take(getIntent());
        root = new FrameLayout(this);
        web = new WebView(this);
        web.setBackgroundColor(Color.TRANSPARENT);
        icons((getResources().getConfiguration().uiMode & Configuration.UI_MODE_NIGHT_MASK) == Configuration.UI_MODE_NIGHT_YES);
        web.addJavascriptInterface(new Host(), "LarikHost");
        if ((getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0) WebView.setWebContentsDebuggingEnabled(true);
        web.setOverScrollMode(WebView.OVER_SCROLL_NEVER);
        web.setVerticalScrollBarEnabled(false);
        web.getSettings().setJavaScriptEnabled(true);
        web.getSettings().setDomStorageEnabled(true);
        web.getSettings().setAllowFileAccess(false);
        web.getSettings().setAllowContentAccess(false);
        web.getSettings().setTextZoom(100);
        root.addView(web, new FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT));
        setContentView(root);

        ViewCompat.setOnApplyWindowInsetsListener(root, (v, in) -> {
            bars = in.getInsets(WindowInsetsCompat.Type.systemBars() | WindowInsetsCompat.Type.displayCutout());
            int ime = in.getInsets(WindowInsetsCompat.Type.ime()).bottom;
            v.setPadding(bars.left, 0, bars.right, ime);
            push(ime > 0, false);
            return WindowInsetsCompat.CONSUMED;
        });

        WebViewAssetLoader loader = new WebViewAssetLoader.Builder()
                .addPathHandler("/", new WebViewAssetLoader.AssetsPathHandler(this)).build();
        web.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (SITE.equals(u.getHost()) && "/masuk/berkas".equals(u.getPath())) return serve(berkas);
                if (SITE.equals(u.getHost()) && "/masuk/foto".equals(u.getPath())) {
                    Uri[] d = dipilih;
                    int i;
                    try { i = Integer.parseInt(String.valueOf(u.getQueryParameter("i"))); } catch (NumberFormatException e) { i = -1; }
                    return serve(i >= 0 && i < d.length ? d[i] : null);
                }
                return loader.shouldInterceptRequest(u);
            }
            // tautan sumber dibuka di peramban, dan hanya bila diketuk
            @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) {
                Uri u = r.getUrl();
                if (u.toString().startsWith(HOME)) return false;
                if (r.hasGesture() && "https".equals(u.getScheme()))
                    try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (RuntimeException e) { Log.w("Larik", e); }
                return true;
            }
            // mesin web bisa dimatikan Android saat memori sempit; layar dibuka ulang, bukan tertutup paksa
            @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
                if (v != web || isFinishing()) return true;
                gone = true;
                root.removeView(v);
                v.destroy();
                recreate();
                return true;
            }
            @Override public void onPageCommitVisible(WebView v, String url) { shown = true; paint(); }
            @Override public void onPageFinished(WebView v, String url) { push(false, true); }
        });
        web.setWebChromeClient(new WebChromeClient() {
            @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
                if (waiting != null) waiting.onReceiveValue(null);
                waiting = cb;
                boolean doc = false, baca = false;
                for (String t : p.getAcceptTypes()) {
                    if (t.contains("larik")) doc = true;
                    if (t.contains("pdf")) baca = true;
                }
                try {
                    if (doc) dokumen.launch(new String[]{"*/*"});
                    // octet-stream ikut, karena sebagian pengelola berkas tidak mengenali jenis Word
                    else if (baca) dokumen.launch(new String[]{"application/pdf", DOCX, "text/plain", "application/octet-stream"});
                    else (p.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE ? fotoBanyak : foto).launch(new PickVisualMediaRequest.Builder().setMediaType(ActivityResultContracts.PickVisualMedia.ImageOnly.INSTANCE).build());
                } catch (RuntimeException e) { deliver(null); }
                return true;
            }
        });
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override public void handleOnBackPressed() {
                web.evaluateJavascript("window.larikBack?larikBack():false", r -> { if (!"true".equals(r)) moveTaskToBack(true); });
            }
        });
        web.loadUrl(HOME + "index.html");
    }

    private void icons(boolean light) {
        WindowInsetsControllerCompat w = WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView());
        w.setAppearanceLightStatusBars(!light);
    }

    private void paint() {
        if (!shown) return;
        root.setBackgroundColor(back);
        web.setBackgroundColor(back);
    }

    /** Beberapa papan ketik mengirim ukuran berulang di setiap huruf; halaman hanya diberi tahu bila benar-benar berubah. */
    private void push(boolean keyboard, boolean force) {
        float d = getResources().getDisplayMetrics().density;
        String js = String.format(Locale.US,
                "(function(s){s.setProperty('--sat','%.1fpx');s.setProperty('--sab','%.1fpx');dispatchEvent(new Event('resize'))})(document.documentElement.style)",
                bars.top / d, keyboard ? 0f : bars.bottom / d);
        if (!force && js.equals(sent)) return;
        sent = js;
        web.evaluateJavascript(js, null);
    }

    @Override public void onConfigurationChanged(Configuration c) { super.onConfigurationChanged(c); web.requestApplyInsets(); }
    /** Papan ketik hanya mau muncul bila halamannya memegang fokus, termasuk saat dibuka dari pintasan tanpa sentuhan. */
    @Override public void onWindowFocusChanged(boolean f) {
        super.onWindowFocusChanged(f);
        if (f && !gone && !web.hasFocus()) web.requestFocus();
    }
    @Override protected void onPause() { super.onPause(); if (!gone) web.onPause(); }
    @Override protected void onResume() { super.onResume(); if (!gone) web.onResume(); }
    @Override protected void onDestroy() { if (!gone) web.destroy(); super.onDestroy(); }

    private final class Host {
        private File file;
        private String mime = "application/octet-stream";
        private OutputStream out;

        @JavascriptInterface
        public synchronized boolean incoming() { boolean a = ada; ada = false; return a; }

        /** Diambil sekali; null bila tidak ada. */
        @JavascriptInterface
        public synchronized String incomingText() { String t = kata; kata = null; return t; }

        /** Nama berkas kiriman, dipakai sebagai judul bila berkasnya tidak punya judul. */
        @JavascriptInterface
        public String incomingName() {
            Uri u = berkas;
            if (u == null) return "";
            try (Cursor c = getContentResolver().query(u, new String[]{OpenableColumns.DISPLAY_NAME}, null, null, null)) {
                String n = c != null && c.moveToFirst() ? c.getString(0) : null;
                return n == null ? "" : n;
            } catch (RuntimeException e) { return ""; }
        }

        /** Ikon bilah status dan warna latar mengikuti layar yang sedang tampil. */
        @JavascriptInterface
        public void bar(boolean light, String color) {
            int c;
            try { c = Color.parseColor(color); } catch (RuntimeException e) { return; }
            boolean pale = Color.luminance(c) > .4f;
            runOnUiThread(() -> {
                back = c;
                icons(light);
                WindowCompat.getInsetsController(getWindow(), getWindow().getDecorView()).setAppearanceLightNavigationBars(pale);
                paint();
            });
        }

        /** Layar tetap menyala selama di mimbar. */
        @JavascriptInterface
        public void awake(boolean on) {
            runOnUiThread(() -> {
                if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
            });
        }

        /** Selama diary berkunci terbuka, isinya tidak tampak di daftar aplikasi terbaru dan tangkapan layar. */
        @JavascriptInterface
        public void rahasia(boolean on) {
            runOnUiThread(() -> {
                if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_SECURE);
                else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_SECURE);
            });
        }

        @JavascriptInterface
        public void copy(String text) {
            runOnUiThread(() -> {
                ClipboardManager c = getSystemService(ClipboardManager.class);
                if (c != null) c.setPrimaryClip(ClipData.newPlainText("Larik", text));
            });
        }

        // Berkas diterima sepotong demi sepotong, supaya PDF besar tidak memenuhi memori.
        @JavascriptInterface
        public synchronized boolean fileBegin(String name, String type) {
            close();
            mime = "application/pdf".equals(type) || "image/png".equals(type) || DOCX.equals(type) ? type : "application/octet-stream";
            File dir = new File(getCacheDir(), "bagikan");
            if (!dir.isDirectory() && !dir.mkdirs()) return false;
            File[] old = dir.listFiles();
            if (old != null) for (File f : old) f.delete();
            try {
                file = new File(dir, new File(name.replaceAll("[\\\\/:*?\"<>|]", "")).getName());
                out = new FileOutputStream(file);
                return true;
            } catch (IOException e) { return false; }
        }

        @JavascriptInterface
        public synchronized boolean fileChunk(String b64) {
            try { out.write(Base64.decode(b64, Base64.DEFAULT)); return true; }
            catch (IOException | RuntimeException e) { close(); return false; }
        }

        @JavascriptInterface
        public synchronized boolean fileClose() { return close(); }

        private boolean close() {
            if (out == null) return true;
            try { out.close(); return true; } catch (IOException e) { return false; } finally { out = null; }
        }

        @JavascriptInterface
        public synchronized void fileDo(String how) {
            if (file == null || !file.isFile()) { tell(false, ""); return; }
            // Android 9 ke bawah tidak punya penyimpanan tanpa izin, jadi lewat lembar bagikan
            if ("save".equals(how) && Build.VERSION.SDK_INT >= 29) save();
            else runOnUiThread(this::share);
        }

        @androidx.annotation.RequiresApi(29)
        private void save() {
            ContentResolver cr = getContentResolver();
            Uri uri = null;
            try {
                ContentValues v = new ContentValues();
                v.put(MediaStore.MediaColumns.DISPLAY_NAME, file.getName());
                v.put(MediaStore.MediaColumns.MIME_TYPE, mime);
                v.put(MediaStore.MediaColumns.RELATIVE_PATH, "Download/Larik");
                v.put(MediaStore.MediaColumns.IS_PENDING, 1);
                uri = cr.insert(MediaStore.Downloads.EXTERNAL_CONTENT_URI, v);
                if (uri == null) throw new IOException("insert");
                try (InputStream in = new FileInputStream(file); OutputStream o = cr.openOutputStream(uri)) {
                    if (o == null) throw new IOException("open");
                    byte[] b = new byte[65536];
                    for (int n; (n = in.read(b)) > 0; ) o.write(b, 0, n);
                }
                v.clear();
                v.put(MediaStore.MediaColumns.IS_PENDING, 0);
                cr.update(uri, v, null, null);
                tell(true, "Download/Larik");
            } catch (IOException | RuntimeException e) {
                Log.w("Larik", "gagal menyimpan", e);
                if (uri != null) try { cr.delete(uri, null, null); } catch (RuntimeException ignored) { }
                tell(false, "");
            }
        }

        private void share() {
            try {
                Uri u = FileProvider.getUriForFile(MainActivity.this, getPackageName() + ".berkas", file);
                Intent i = new Intent(Intent.ACTION_SEND).setType(mime).putExtra(Intent.EXTRA_STREAM, u).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                i.setClipData(ClipData.newRawUri("", u));
                startActivity(Intent.createChooser(i, "Bagikan tulisan"));
                tell(true, "");
            } catch (RuntimeException e) { tell(false, ""); }
        }

        private void tell(boolean ok, String where) {
            runOnUiThread(() -> web.evaluateJavascript("window.larikSaved&&larikSaved(" + ok + ",'" + where + "')", null));
        }
    }
}

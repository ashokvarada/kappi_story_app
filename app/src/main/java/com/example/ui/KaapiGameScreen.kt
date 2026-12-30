package com.example.ui

import android.annotation.SuppressLint
import android.graphics.Color as AndroidColor
import android.os.Build
import android.view.View
import android.view.ViewGroup
import android.webkit.WebChromeClient
import android.webkit.WebSettings
import android.webkit.WebView
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.WindowInsets
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.safeDrawing
import androidx.compose.foundation.layout.windowInsetsPadding
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.testTag
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.lifecycle.Lifecycle
import androidx.lifecycle.LifecycleEventObserver
import androidx.lifecycle.compose.LocalLifecycleOwner
import com.example.R
import com.example.web.LocalAssetWebViewClient

private const val BACK_DISPATCH_SCRIPT =
  """
  (function() {
    var closeStory = document.querySelector('button[aria-label="Close chapter story"]');
    if (closeStory) { closeStory.click(); return 'handled'; }
    var closeMini = document.querySelector('[data-kaapi-mini] button[aria-label="Close"]');
    if (closeMini) { closeMini.click(); return 'handled'; }
    var closeSettings = document.querySelector('button[aria-label="Close settings"]');
    if (closeSettings) { closeSettings.click(); return 'handled'; }
    var closeBriefing = document.querySelector('button[aria-label="Close briefing"]');
    if (closeBriefing) { closeBriefing.click(); return 'handled'; }
    var closeMap = document.querySelector('[aria-label="Map"] button[aria-label="Close map"]');
    if (closeMap) { closeMap.click(); return 'handled'; }
    var story = document.querySelector('section[aria-label="The Kaapi Story Introduction"]');
    if (story) {
      var storyButtons = story.querySelectorAll('header button');
      for (var i = 0; i < storyButtons.length; i++) {
        var label = (storyButtons[i].textContent || '').trim().toLowerCase();
        if (label === 'back' || label === 'skip') { storyButtons[i].click(); return 'handled'; }
      }
      return 'handled';
    }
    var menu = document.querySelector('section[aria-label="The Kaapi Story Menu"]');
    if (menu) {
      var cancelBtn = Array.from(menu.querySelectorAll('button')).find(function(b) {
        return (b.textContent || '').trim().toLowerCase() === 'cancel';
      });
      if (cancelBtn) { cancelBtn.click(); return 'handled'; }
      return 'exit';
    }
    var homeBtn = document.querySelector('button[aria-label="Return to home"]');
    if (homeBtn) { homeBtn.click(); return 'handled'; }
    return 'exit';
  })();
  """

@SuppressLint("SetJavaScriptEnabled")
@Composable
fun KaapiGameScreen(modifier: Modifier = Modifier) {
  val context = LocalContext.current
  val lifecycleOwner = LocalLifecycleOwner.current
  var loadError by remember { mutableStateOf<String?>(null) }
  var webViewRef by remember { mutableStateOf<WebView?>(null) }

  val webView = remember(context) {
    WebView(context).apply {
      layoutParams =
        ViewGroup.LayoutParams(
          ViewGroup.LayoutParams.MATCH_PARENT,
          ViewGroup.LayoutParams.MATCH_PARENT,
        )
      setBackgroundColor(AndroidColor.parseColor("#140D0B"))
      overScrollMode = View.OVER_SCROLL_NEVER
      isVerticalScrollBarEnabled = false
      isHorizontalScrollBarEnabled = false
      isHapticFeedbackEnabled = true
      setLayerType(View.LAYER_TYPE_HARDWARE, null)

      if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.KITKAT) {
        WebView.setWebContentsDebuggingEnabled(true)
      }

      settings.apply {
        javaScriptEnabled = true
        domStorageEnabled = true
        mediaPlaybackRequiresUserGesture = false
        useWideViewPort = true
        loadWithOverviewMode = true
        setSupportZoom(false)
        builtInZoomControls = false
        displayZoomControls = false
        allowFileAccess = false
        allowContentAccess = false
        mixedContentMode = WebSettings.MIXED_CONTENT_NEVER_ALLOW
        cacheMode = WebSettings.LOAD_DEFAULT
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
          safeBrowsingEnabled = false
        }
      }

      webChromeClient = object : WebChromeClient() {
        override fun onConsoleMessage(consoleMessage: android.webkit.ConsoleMessage?): Boolean {
          consoleMessage?.let {
            android.util.Log.d("KaapiWebView", "${it.message()} -- Line ${it.lineNumber()} of ${it.sourceId()}")
          }
          return true
        }
      }
      webViewClient =
        LocalAssetWebViewClient(
          context = context.applicationContext,
          onRenderError = { message -> loadError = message.ifBlank { "Unable to start graphics." } },
        )
      loadUrl(LocalAssetWebViewClient.START_URL)
    }
  }

  DisposableEffect(lifecycleOwner, webView) {
    webViewRef = webView
    val observer = LifecycleEventObserver { _, event ->
      when (event) {
        Lifecycle.Event.ON_PAUSE -> {
          webView.onPause()
          webView.pauseTimers()
        }
        Lifecycle.Event.ON_RESUME -> {
          webView.resumeTimers()
          webView.onResume()
        }
        else -> Unit
      }
    }
    lifecycleOwner.lifecycle.addObserver(observer)
    onDispose {
      lifecycleOwner.lifecycle.removeObserver(observer)
      webViewRef = null
      webView.stopLoading()
      webView.destroy()
    }
  }

  BackHandler(enabled = true) {
    val activeWebView = webViewRef
    if (activeWebView == null || loadError != null) {
      (context as? ComponentActivity)?.finish()
      return@BackHandler
    }
    activeWebView.evaluateJavascript(BACK_DISPATCH_SCRIPT) { result ->
      val cleaned = result?.trim('"')
      if (cleaned == "exit") {
        (context as? ComponentActivity)?.finish()
      }
    }
  }

  Box(
    modifier =
      modifier
        .fillMaxSize()
        .background(MaterialTheme.colorScheme.background)
        .windowInsetsPadding(WindowInsets.safeDrawing),
  ) {
    if (loadError == null) {
      AndroidView(
        factory = { webView },
        modifier = Modifier.fillMaxSize().testTag("kaapi_game_webview"),
      )
    } else {
      Column(
        modifier = Modifier.fillMaxSize().padding(24.dp),
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.Center,
      ) {
        Text(
          text = stringResource(R.string.app_name),
          style = MaterialTheme.typography.headlineSmall,
          color = MaterialTheme.colorScheme.primary,
          textAlign = TextAlign.Center,
        )
        Text(
          text = stringResource(R.string.graphics_error_message),
          style = MaterialTheme.typography.bodyMedium,
          color = MaterialTheme.colorScheme.onBackground,
          textAlign = TextAlign.Center,
          modifier = Modifier.padding(top = 12.dp, bottom = 24.dp),
        )
        Button(
          onClick = {
            loadError = null
            webView.loadUrl(LocalAssetWebViewClient.START_URL)
          },
          colors =
            ButtonDefaults.buttonColors(
              containerColor = MaterialTheme.colorScheme.primary,
              contentColor = MaterialTheme.colorScheme.onPrimary,
            ),
          modifier = Modifier.testTag("retry_game_button"),
        ) {
          Text(text = stringResource(R.string.retry_button))
        }
      }
    }
  }
}

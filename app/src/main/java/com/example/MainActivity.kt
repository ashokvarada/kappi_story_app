package com.example

import android.content.Context
import android.content.pm.ActivityInfo
import android.graphics.Color
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import com.example.ui.KaapiGameScreen
import com.example.ui.theme.KaapiStoryTheme
import java.io.File

class MainActivity : ComponentActivity() {
  override fun onCreate(savedInstanceState: Bundle?) {
    super.onCreate(savedInstanceState)
    clearStaleVariationsSeed()
    requestedOrientation = ActivityInfo.SCREEN_ORIENTATION_PORTRAIT
    enableEdgeToEdge(
      statusBarStyle = SystemBarStyle.dark(Color.TRANSPARENT),
      navigationBarStyle = SystemBarStyle.dark(Color.TRANSPARENT),
    )
    setContent {
      KaapiStoryTheme {
        KaapiGameScreen()
      }
    }
  }

  private fun clearStaleVariationsSeed() {
    runCatching {
      val webViewDir = getDir("webview", Context.MODE_PRIVATE)
      listOf("variations_seed", "variations_seed_new", "variations_stamp").forEach { name ->
        File(webViewDir, name).takeIf { it.exists() }?.delete()
      }
    }
  }
}

package com.example.web

import android.content.Context
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebView
import android.webkit.WebViewClient
import java.io.ByteArrayInputStream
import java.io.IOException

/**
 * Serves the bundled Kaapi Story web build from app assets over a synthetic HTTPS origin
 * so ES modules, WebGL textures, DOM storage, and Web Audio run identically 100% offline.
 */
class LocalAssetWebViewClient(
  private val context: Context,
  private val onRenderError: (String) -> Unit,
) : WebViewClient() {

  companion object {
    const val APP_HOST = "appassets.androidplatform.net"
    const val START_URL = "https://$APP_HOST/index.html"
    private const val ASSET_ROOT = "web"
  }

  override fun shouldInterceptRequest(
    view: WebView,
    request: WebResourceRequest,
  ): WebResourceResponse? {
    val uri = request.url
    if (uri.scheme != "https" || uri.host != APP_HOST) {
      // Strictly offline: block unintended external requests without hanging or requiring INTERNET.
      return WebResourceResponse(
        "text/plain",
        "UTF-8",
        403,
        "Forbidden",
        emptyMap(),
        ByteArrayInputStream(ByteArray(0)),
      )
    }

    val rawPath = uri.path?.trimStart('/').orEmpty()
    val safePath = if (rawPath.isEmpty()) "index.html" else rawPath
    if (safePath == "favicon.ico") {
      return WebResourceResponse("image/x-icon", null, 200, "OK", emptyMap(), ByteArrayInputStream(ByteArray(0)))
    }
    if (safePath.contains("..")) {
      return notFoundResponse()
    }

    val assetPath = "$ASSET_ROOT/$safePath"
    return try {
      val stream = context.assets.open(assetPath)
      val mimeType = resolveMimeType(safePath)
      val encoding = if (isTextMime(mimeType)) "UTF-8" else null
      val headers =
        mapOf(
          "Access-Control-Allow-Origin" to "https://$APP_HOST",
          "Cache-Control" to if (safePath.startsWith("assets/")) "max-age=31536000, immutable" else "no-cache",
        )
      WebResourceResponse(mimeType, encoding, 200, "OK", headers, stream)
    } catch (_: IOException) {
      notFoundResponse()
    }
  }

  override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
    return request.url.host != APP_HOST
  }

  override fun onReceivedError(
    view: WebView,
    request: WebResourceRequest,
    error: android.webkit.WebResourceError,
  ) {
    if (request.isForMainFrame) {
      onRenderError(error.description?.toString().orEmpty())
    }
  }

  override fun onRenderProcessGone(
    view: WebView,
    detail: android.webkit.RenderProcessGoneDetail,
  ): Boolean {
    onRenderError("Graphics process stopped.")
    return true
  }

  private fun notFoundResponse(): WebResourceResponse =
    WebResourceResponse(
      "text/plain",
      "UTF-8",
      404,
      "Not Found",
      emptyMap(),
      ByteArrayInputStream(ByteArray(0)),
    )

  private fun resolveMimeType(path: String): String {
    val ext = path.substringAfterLast('.', "").lowercase()
    return when (ext) {
      "html", "htm" -> "text/html"
      "js", "mjs", "cjs" -> "text/javascript"
      "css" -> "text/css"
      "json" -> "application/json"
      "jpg", "jpeg" -> "image/jpeg"
      "png" -> "image/png"
      "webp" -> "image/webp"
      "svg" -> "image/svg+xml"
      "ico" -> "image/x-icon"
      "ttf" -> "font/ttf"
      "otf" -> "font/otf"
      "woff" -> "font/woff"
      "woff2" -> "font/woff2"
      "wasm" -> "application/wasm"
      "mp3" -> "audio/mpeg"
      "wav" -> "audio/wav"
      "ogg" -> "audio/ogg"
      else -> "application/octet-stream"
    }
  }

  private fun isTextMime(mimeType: String): Boolean =
    mimeType.startsWith("text/") || mimeType == "application/json" || mimeType == "image/svg+xml"
}

.class final Lcom/etherealnymph/guanlan/MainActivity$AppWebViewClient;
.super Landroid/webkit/WebViewClient;
.source "SourceFile"


# instance fields
.field final synthetic this$0:Lcom/etherealnymph/guanlan/MainActivity;


# direct methods
.method constructor <init>(Lcom/etherealnymph/guanlan/MainActivity;)V
    .registers 2

    .line 1339
    iput-object p1, p0, Lcom/etherealnymph/guanlan/MainActivity$AppWebViewClient;->this$0:Lcom/etherealnymph/guanlan/MainActivity;

    invoke-direct {p0}, Landroid/webkit/WebViewClient;-><init>()V

    return-void
.end method


# virtual methods
.method public final doUpdateVisitedHistory(Landroid/webkit/WebView;Ljava/lang/String;Z)V
    .registers 4

    .line 1422
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity$AppWebViewClient;->this$0:Lcom/etherealnymph/guanlan/MainActivity;

    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$mupdateNavButtons(Lcom/etherealnymph/guanlan/MainActivity;)V

    return-void
.end method

.method public final onPageCommitVisible(Landroid/webkit/WebView;Ljava/lang/String;)V
    .registers 4

    .line 1392
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity$AppWebViewClient;->this$0:Lcom/etherealnymph/guanlan/MainActivity;

    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetdestroyed(Lcom/etherealnymph/guanlan/MainActivity;)Z

    move-result v0

    if-nez v0, :cond_1a

    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgeterrorVisible(Lcom/etherealnymph/guanlan/MainActivity;)Z

    move-result v0

    if-nez v0, :cond_1a

    invoke-static {p0, p2}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$mmatchesPendingUrl(Lcom/etherealnymph/guanlan/MainActivity;Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_1a

    .line 1393
    invoke-static {p0, p1, p2}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$mmatchPageTheme(Lcom/etherealnymph/guanlan/MainActivity;Landroid/webkit/WebView;Ljava/lang/String;)V

    .line 1394
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$mhideLoadingOverlayNow(Lcom/etherealnymph/guanlan/MainActivity;)V

    :cond_1a
    return-void
.end method

.method public final onPageFinished(Landroid/webkit/WebView;Ljava/lang/String;)V
    .registers 7

    .line 1400
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity$AppWebViewClient;->this$0:Lcom/etherealnymph/guanlan/MainActivity;

    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetdestroyed(Lcom/etherealnymph/guanlan/MainActivity;)Z

    move-result v0

    if-eqz v0, :cond_9

    return-void

    :cond_9
    const/4 v0, 0x0

    .line 1403
    invoke-static {p0, v0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fputpageLoading(Lcom/etherealnymph/guanlan/MainActivity;Z)V

    .line 1404
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fputhasContent(Lcom/etherealnymph/guanlan/MainActivity;)V

    if-eqz p2, :cond_18

    .line 1406
    invoke-static {p0, p2}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fputpendingUrl(Lcom/etherealnymph/guanlan/MainActivity;Ljava/lang/String;)V

    .line 1407
    invoke-static {p0, p2}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$mupdateSectionFromUrl(Lcom/etherealnymph/guanlan/MainActivity;Ljava/lang/String;)V

    .line 1409
    :cond_18
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$mupdateNavButtons(Lcom/etherealnymph/guanlan/MainActivity;)V

    .line 1410
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetpageProgress(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/widget/ProgressBar;

    move-result-object v0

    const/16 v1, 0x64

    const/4 v2, 0x1

    invoke-virtual {v0, v1, v2}, Landroid/widget/ProgressBar;->setProgress(IZ)V

    .line 1411
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetpageProgress(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/widget/ProgressBar;

    move-result-object v0

    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgethideProgressRunnable(Lcom/etherealnymph/guanlan/MainActivity;)Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda14;

    move-result-object v1

    invoke-virtual {v0, v1}, Landroid/view/View;->removeCallbacks(Ljava/lang/Runnable;)Z

    .line 1412
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetpageProgress(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/widget/ProgressBar;

    move-result-object v0

    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgethideProgressRunnable(Lcom/etherealnymph/guanlan/MainActivity;)Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda14;

    move-result-object v1

    const-wide/16 v2, 0x118

    invoke-virtual {v0, v1, v2, v3}, Landroid/view/View;->postDelayed(Ljava/lang/Runnable;J)Z

    .line 1414
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgeterrorVisible(Lcom/etherealnymph/guanlan/MainActivity;)Z

    move-result v0

    if-nez v0, :cond_49

    .line 1415
    invoke-static {p0, p1, p2}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$mmatchPageTheme(Lcom/etherealnymph/guanlan/MainActivity;Landroid/webkit/WebView;Ljava/lang/String;)V

    .line 1416
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$mhideLoadingOverlayNow(Lcom/etherealnymph/guanlan/MainActivity;)V

    :cond_49
    return-void
.end method

.method public final onPageStarted(Landroid/webkit/WebView;Ljava/lang/String;Landroid/graphics/Bitmap;)V
    .registers 4

    .line 1357
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity$AppWebViewClient;->this$0:Lcom/etherealnymph/guanlan/MainActivity;

    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetdestroyed(Lcom/etherealnymph/guanlan/MainActivity;)Z

    move-result p1

    if-nez p1, :cond_bb

    if-nez p2, :cond_c

    goto/16 :goto_bb

    :cond_c
    const/4 p1, 0x1

    .line 1360
    invoke-static {p0, p1}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fputpageLoading(Lcom/etherealnymph/guanlan/MainActivity;Z)V

    .line 1361
    invoke-static {p0, p2}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fputpendingUrl(Lcom/etherealnymph/guanlan/MainActivity;Ljava/lang/String;)V

    .line 1362
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetsearchVisible(Lcom/etherealnymph/guanlan/MainActivity;)Z

    move-result p1

    if-eqz p1, :cond_1c

    .line 1363
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$mhideSearchBar(Lcom/etherealnymph/guanlan/MainActivity;)V

    .line 1365
    :cond_1c
    invoke-static {p2}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object p1

    invoke-static {p0, p1}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$misInternalHost(Lcom/etherealnymph/guanlan/MainActivity;Landroid/net/Uri;)Z

    move-result p1

    if-eqz p1, :cond_29

    .line 1366
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fputbrowsingExternal(Lcom/etherealnymph/guanlan/MainActivity;)V

    .line 1368
    :cond_29
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$mhideErrorImmediately(Lcom/etherealnymph/guanlan/MainActivity;)V

    .line 1369
    invoke-static {p0, p2}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$mupdateSectionFromUrl(Lcom/etherealnymph/guanlan/MainActivity;Ljava/lang/String;)V

    .line 1370
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$mupdateNavButtonsSoon(Lcom/etherealnymph/guanlan/MainActivity;)V

    .line 1372
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetpageProgress(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/widget/ProgressBar;

    move-result-object p1

    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgethideProgressRunnable(Lcom/etherealnymph/guanlan/MainActivity;)Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda14;

    move-result-object p2

    invoke-virtual {p1, p2}, Landroid/view/View;->removeCallbacks(Ljava/lang/Runnable;)Z

    .line 1373
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetpageProgress(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/widget/ProgressBar;

    move-result-object p1

    invoke-virtual {p1}, Landroid/view/View;->animate()Landroid/view/ViewPropertyAnimator;

    move-result-object p1

    invoke-virtual {p1}, Landroid/view/ViewPropertyAnimator;->cancel()V

    .line 1374
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetpageProgress(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/widget/ProgressBar;

    move-result-object p1

    const/high16 p2, 0x3f800000    # 1.0f

    invoke-virtual {p1, p2}, Landroid/view/View;->setAlpha(F)V

    const/4 p1, -0x1

    .line 1375
    invoke-static {p0, p1}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fputlastProgress(Lcom/etherealnymph/guanlan/MainActivity;I)V

    .line 1376
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetpageProgress(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/widget/ProgressBar;

    move-result-object p1

    const/4 p2, 0x3

    const/4 p3, 0x0

    invoke-virtual {p1, p2, p3}, Landroid/widget/ProgressBar;->setProgress(IZ)V

    .line 1378
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetloadingOverlay(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/view/View;

    move-result-object p1

    invoke-virtual {p1}, Landroid/view/View;->getVisibility()I

    move-result p1

    if-eqz p1, :cond_75

    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgethasContent(Lcom/etherealnymph/guanlan/MainActivity;)Z

    move-result p1

    if-nez p1, :cond_75

    .line 1379
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetcurrentSection(Lcom/etherealnymph/guanlan/MainActivity;)I

    move-result p1

    invoke-static {p0, p1}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$mshowLoadingOverlay(Lcom/etherealnymph/guanlan/MainActivity;I)V

    .line 1381
    :cond_75
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetloadingPercent(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/widget/TextView;

    move-result-object p1

    if-eqz p1, :cond_91

    .line 1382
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetloadingPercent(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/widget/TextView;

    move-result-object p1

    invoke-static {p2}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object p2

    filled-new-array {p2}, [Ljava/lang/Object;

    move-result-object p2

    const p3, 0x7f050020

    invoke-virtual {p0, p3, p2}, Landroid/content/Context;->getString(I[Ljava/lang/Object;)Ljava/lang/String;

    move-result-object p2

    invoke-virtual {p1, p2}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 1385
    :cond_91
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetreloadButton(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/widget/ImageButton;

    move-result-object p1

    invoke-virtual {p1}, Landroid/view/View;->animate()Landroid/view/ViewPropertyAnimator;

    move-result-object p1

    invoke-virtual {p1}, Landroid/view/ViewPropertyAnimator;->cancel()V

    .line 1386
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetreloadButton(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/widget/ImageButton;

    move-result-object p1

    const/4 p2, 0x0

    invoke-virtual {p1, p2}, Landroid/view/View;->setRotation(F)V

    .line 1387
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetreloadButton(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/widget/ImageButton;

    move-result-object p0

    invoke-virtual {p0}, Landroid/view/View;->animate()Landroid/view/ViewPropertyAnimator;

    move-result-object p0

    const/high16 p1, 0x43b40000    # 360.0f

    invoke-virtual {p0, p1}, Landroid/view/ViewPropertyAnimator;->rotation(F)Landroid/view/ViewPropertyAnimator;

    move-result-object p0

    const-wide/16 p1, 0x208

    invoke-virtual {p0, p1, p2}, Landroid/view/ViewPropertyAnimator;->setDuration(J)Landroid/view/ViewPropertyAnimator;

    move-result-object p0

    invoke-virtual {p0}, Landroid/view/ViewPropertyAnimator;->start()V

    :cond_bb
    :goto_bb
    return-void
.end method

.method public final onReceivedError(Landroid/webkit/WebView;Landroid/webkit/WebResourceRequest;Landroid/webkit/WebResourceError;)V
    .registers 5

    if-eqz p2, :cond_8d

    .line 1430
    invoke-interface {p2}, Landroid/webkit/WebResourceRequest;->isForMainFrame()Z

    move-result p1

    if-eqz p1, :cond_8d

    if-nez p3, :cond_c

    goto/16 :goto_8d

    .line 1433
    :cond_c
    invoke-interface {p2}, Landroid/webkit/WebResourceRequest;->getUrl()Landroid/net/Uri;

    move-result-object p1

    invoke-virtual {p1}, Landroid/net/Uri;->toString()Ljava/lang/String;

    move-result-object p1

    const-string p2, "about:"

    .line 1434
    invoke-virtual {p1, p2}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result p2

    if-eqz p2, :cond_1d

    return-void

    .line 1437
    :cond_1d
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity$AppWebViewClient;->this$0:Lcom/etherealnymph/guanlan/MainActivity;

    invoke-static {p0, p1}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$mmatchesPendingUrl(Lcom/etherealnymph/guanlan/MainActivity;Ljava/lang/String;)Z

    move-result p2

    if-nez p2, :cond_26

    return-void

    .line 1440
    :cond_26
    invoke-virtual {p3}, Landroid/webkit/WebResourceError;->getErrorCode()I

    move-result p2

    const-string p3, "connectivity"

    .line 1216
    invoke-virtual {p0, p3}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object p3

    check-cast p3, Landroid/net/ConnectivityManager;

    if-nez p3, :cond_35

    goto :goto_4a

    .line 1220
    :cond_35
    invoke-virtual {p3}, Landroid/net/ConnectivityManager;->getActiveNetwork()Landroid/net/Network;

    move-result-object v0

    if-nez v0, :cond_3c

    goto :goto_4c

    .line 1224
    :cond_3c
    invoke-virtual {p3, v0}, Landroid/net/ConnectivityManager;->getNetworkCapabilities(Landroid/net/Network;)Landroid/net/NetworkCapabilities;

    move-result-object p3

    if-eqz p3, :cond_4c

    const/16 v0, 0xc

    .line 1226
    invoke-virtual {p3, v0}, Landroid/net/NetworkCapabilities;->hasCapability(I)Z

    move-result p3

    if-eqz p3, :cond_4c

    :goto_4a
    const/4 p3, 0x1

    goto :goto_4d

    :cond_4c
    :goto_4c
    const/4 p3, 0x0

    :goto_4d
    if-nez p3, :cond_5e

    const p3, 0x7f05001a

    .line 1444
    invoke-virtual {p0, p3}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object p3

    const v0, 0x7f050013

    .line 1445
    invoke-virtual {p0, v0}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object v0

    goto :goto_8a

    :cond_5e
    const/4 p3, -0x8

    const v0, 0x7f050018

    if-ne p2, p3, :cond_70

    .line 1447
    invoke-virtual {p0, v0}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object p3

    const v0, 0x7f050017

    .line 1448
    invoke-virtual {p0, v0}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object v0

    goto :goto_8a

    :cond_70
    const/4 p3, -0x2

    if-ne p2, p3, :cond_7f

    .line 1450
    invoke-virtual {p0, v0}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object p3

    const v0, 0x7f050010

    .line 1451
    invoke-virtual {p0, v0}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object v0

    goto :goto_8a

    .line 1453
    :cond_7f
    invoke-virtual {p0, v0}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object p3

    const v0, 0x7f050012

    .line 1454
    invoke-virtual {p0, v0}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object v0

    .line 1456
    :goto_8a
    invoke-static {p0, p3, v0, p1, p2}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$mshowError(Lcom/etherealnymph/guanlan/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;I)V

    :cond_8d
    :goto_8d
    return-void
.end method

.method public final onReceivedHttpError(Landroid/webkit/WebView;Landroid/webkit/WebResourceRequest;Landroid/webkit/WebResourceResponse;)V
    .registers 6

    if-eqz p2, :cond_5e

    .line 1464
    invoke-interface {p2}, Landroid/webkit/WebResourceRequest;->isForMainFrame()Z

    move-result p1

    if-eqz p1, :cond_5e

    if-nez p3, :cond_b

    goto :goto_5e

    .line 1467
    :cond_b
    invoke-virtual {p3}, Landroid/webkit/WebResourceResponse;->getStatusCode()I

    move-result p1

    const/16 p3, 0x190

    if-ge p1, p3, :cond_14

    return-void

    .line 1471
    :cond_14
    invoke-interface {p2}, Landroid/webkit/WebResourceRequest;->getUrl()Landroid/net/Uri;

    move-result-object p3

    invoke-virtual {p3}, Landroid/net/Uri;->toString()Ljava/lang/String;

    move-result-object p3

    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity$AppWebViewClient;->this$0:Lcom/etherealnymph/guanlan/MainActivity;

    invoke-static {p0, p3}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$mmatchesPendingUrl(Lcom/etherealnymph/guanlan/MainActivity;Ljava/lang/String;)Z

    move-result p3

    if-nez p3, :cond_25

    return-void

    :cond_25
    const/16 p3, 0x194

    if-ne p1, p3, :cond_31

    const p3, 0x7f050019

    .line 1476
    invoke-virtual {p0, p3}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object p3

    goto :goto_44

    :cond_31
    const/16 p3, 0x1f4

    if-lt p1, p3, :cond_3d

    const p3, 0x7f05001b

    .line 1478
    invoke-virtual {p0, p3}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object p3

    goto :goto_44

    :cond_3d
    const p3, 0x7f050018

    .line 1480
    invoke-virtual {p0, p3}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object p3

    .line 1482
    :goto_44
    invoke-static {p1}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v0

    filled-new-array {v0}, [Ljava/lang/Object;

    move-result-object v0

    const v1, 0x7f050011

    invoke-virtual {p0, v1, v0}, Landroid/content/Context;->getString(I[Ljava/lang/Object;)Ljava/lang/String;

    move-result-object v0

    .line 1483
    invoke-interface {p2}, Landroid/webkit/WebResourceRequest;->getUrl()Landroid/net/Uri;

    move-result-object p2

    invoke-virtual {p2}, Landroid/net/Uri;->toString()Ljava/lang/String;

    move-result-object p2

    invoke-static {p0, p3, v0, p2, p1}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$mshowError(Lcom/etherealnymph/guanlan/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;I)V

    :cond_5e
    :goto_5e
    return-void
.end method

.method public final onReceivedSslError(Landroid/webkit/WebView;Landroid/webkit/SslErrorHandler;Landroid/net/http/SslError;)V
    .registers 5

    if-eqz p2, :cond_5

    .line 1492
    invoke-virtual {p2}, Landroid/webkit/SslErrorHandler;->cancel()V

    .line 1494
    :cond_5
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity$AppWebViewClient;->this$0:Lcom/etherealnymph/guanlan/MainActivity;

    if-eqz p3, :cond_14

    invoke-virtual {p3}, Landroid/net/http/SslError;->getUrl()Ljava/lang/String;

    move-result-object p1

    if-eqz p1, :cond_14

    .line 1495
    invoke-virtual {p3}, Landroid/net/http/SslError;->getUrl()Ljava/lang/String;

    move-result-object p1

    goto :goto_18

    .line 1496
    :cond_14
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetpendingUrl(Lcom/etherealnymph/guanlan/MainActivity;)Ljava/lang/String;

    move-result-object p1

    :goto_18
    const p2, 0x7f05001c

    .line 1498
    invoke-virtual {p0, p2}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object p2

    const p3, 0x7f050015

    .line 1499
    invoke-virtual {p0, p3}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object p3

    const/16 v0, -0xb

    .line 1497
    invoke-static {p0, p2, p3, p1, v0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$mshowError(Lcom/etherealnymph/guanlan/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;I)V

    return-void
.end method

.method public final onRenderProcessGone(Landroid/webkit/WebView;Landroid/webkit/RenderProcessGoneDetail;)Z
    .registers 6

    .line 1508
    iget-object p1, p0, Lcom/etherealnymph/guanlan/MainActivity$AppWebViewClient;->this$0:Lcom/etherealnymph/guanlan/MainActivity;

    invoke-static {p1}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fputrendererGone(Lcom/etherealnymph/guanlan/MainActivity;)V

    const/4 v0, 0x1

    if-eqz p2, :cond_10

    .line 1509
    invoke-virtual {p2}, Landroid/webkit/RenderProcessGoneDetail;->didCrash()Z

    move-result p2

    if-eqz p2, :cond_10

    move p2, v0

    goto :goto_11

    :cond_10
    const/4 p2, 0x0

    .line 1510
    :goto_11
    new-instance v1, Ljava/lang/StringBuilder;

    const-string v2, "WebView renderer gone, crashed="

    invoke-direct {v1, v2}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v1, p2}, Ljava/lang/StringBuilder;->append(Z)Ljava/lang/StringBuilder;

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p2

    const-string v1, "Guanlan"

    invoke-static {v1, p2}, Landroid/util/Log;->w(Ljava/lang/String;Ljava/lang/String;)I

    const p2, 0x7f05002a

    .line 1511
    invoke-virtual {p1, p2}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object p2

    invoke-static {p1, p2}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$mshowToast(Lcom/etherealnymph/guanlan/MainActivity;Ljava/lang/String;)V

    .line 1512
    invoke-static {p1}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetroot(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/widget/FrameLayout;

    move-result-object p1

    new-instance p2, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda14;

    const/4 v1, 0x4

    invoke-direct {p2, p0, v1}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda14;-><init>(Ljava/lang/Object;I)V

    const-wide/16 v1, 0x168

    invoke-virtual {p1, p2, v1, v2}, Landroid/view/View;->postDelayed(Ljava/lang/Runnable;J)Z

    return v0
.end method

.method public final shouldOverrideUrlLoading(Landroid/webkit/WebView;Landroid/webkit/WebResourceRequest;)Z
    .registers 3

    if-eqz p2, :cond_14

    .line 1343
    invoke-interface {p2}, Landroid/webkit/WebResourceRequest;->isForMainFrame()Z

    move-result p1

    if-nez p1, :cond_9

    goto :goto_14

    .line 1346
    :cond_9
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity$AppWebViewClient;->this$0:Lcom/etherealnymph/guanlan/MainActivity;

    invoke-interface {p2}, Landroid/webkit/WebResourceRequest;->getUrl()Landroid/net/Uri;

    move-result-object p1

    invoke-static {p0, p1}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$mhandleUri(Lcom/etherealnymph/guanlan/MainActivity;Landroid/net/Uri;)Z

    move-result p0

    return p0

    :cond_14
    :goto_14
    const/4 p0, 0x0

    return p0
.end method

.method public final shouldOverrideUrlLoading(Landroid/webkit/WebView;Ljava/lang/String;)Z
    .registers 3

    .line 1352
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity$AppWebViewClient;->this$0:Lcom/etherealnymph/guanlan/MainActivity;

    invoke-static {p2}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object p1

    invoke-static {p0, p1}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$mhandleUri(Lcom/etherealnymph/guanlan/MainActivity;Landroid/net/Uri;)Z

    move-result p0

    return p0
.end method

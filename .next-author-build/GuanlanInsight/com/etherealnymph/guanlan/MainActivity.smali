.class public Lcom/etherealnymph/guanlan/MainActivity;
.super Landroid/app/Activity;
.source "SourceFile"


# static fields
.field public static final synthetic $r8$clinit:I


# instance fields
.field private backButton:Landroid/widget/ImageButton;

.field private bottomBar:Landroid/view/View;

.field private brandSubtitle:Landroid/widget/TextView;

.field private browsingExternal:Z

.field private currentSection:I

.field private customView:Landroid/view/View;

.field private customViewCallback:Landroid/webkit/WebChromeClient$CustomViewCallback;

.field private customViewContainer:Landroid/widget/FrameLayout;

.field private destroyed:Z

.field private displayDialog:Landroid/app/AlertDialog;

.field private final dragBounds:Landroid/graphics/Rect;

.field private errorMessage:Landroid/widget/TextView;

.field private errorOverlay:Landroid/widget/ScrollView;

.field private errorPortal:Landroid/widget/TextView;

.field private errorRetry:Landroid/widget/TextView;

.field private errorTarget:Landroid/widget/TextView;

.field private errorTitle:Landroid/widget/TextView;

.field private errorVisible:Z

.field private fabCurrentX:I

.field private fabCurrentY:I

.field private fabDownRawX:F

.field private fabDownRawY:F

.field private fabDragging:Z

.field private fabOnRight:Z

.field private fabSize:I

.field private fabStartX:I

.field private fabStartY:I

.field private fabTouchSlop:I

.field private fabYFraction:F

.field private filePathCallback:Landroid/webkit/ValueCallback;

.field private hasContent:Z

.field private final hideProgressRunnable:Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda14;

.field private imeBottom:I

.field private imeVisible:Z

.field private insetBottom:I

.field private insetLeft:I

.field private insetRight:I

.field private insetTop:I

.field private lastFailedUrl:Ljava/lang/String;

.field private lastProgress:I

.field private loadingOverlay:Landroid/view/View;

.field private loadingPercent:Landroid/widget/TextView;

.field private loadingTitle:Landroid/widget/TextView;

.field private pageLoading:Z

.field private pageProgress:Landroid/widget/ProgressBar;

.field private pendingUrl:Ljava/lang/String;

.field private reloadButton:Landroid/widget/ImageButton;

.field private renderedOfferPortal:Z

.field private renderedSection:I

.field private rendererGone:Z

.field private root:Landroid/widget/FrameLayout;

.field private searchBar:Landroid/view/View;

.field private searchButton:Landroid/widget/ImageButton;

.field private searchClose:Landroid/widget/ImageButton;

.field private searchGo:Landroid/widget/TextView;

.field private searchInput:Landroid/widget/EditText;

.field private searchVisible:Z

.field private switchIcon:Landroid/widget/ImageView;

.field private switchLabel:Landroid/widget/TextView;

.field private topBar:Landroid/view/View;

.field private final updateNavigation:Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda14;

.field private webView:Landroid/webkit/WebView;


# direct methods
.method public static $r8$lambda$-M-C4zm2Ag9w7kT3Jz7bBq5pSl4(Lcom/etherealnymph/guanlan/MainActivity;Landroid/view/View;)V
    .registers 3

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    if-eqz p1, :cond_9

    const/4 v0, 0x3

    .line 1243
    invoke-virtual {p1, v0}, Landroid/view/View;->performHapticFeedback(I)Z

    .line 481
    :cond_9
    iget-object p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    if-eqz p1, :cond_19

    invoke-virtual {p1}, Landroid/webkit/WebView;->canGoBack()Z

    move-result p1

    if-eqz p1, :cond_19

    .line 482
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    invoke-virtual {p0}, Landroid/webkit/WebView;->goBack()V

    goto :goto_1c

    .line 484
    :cond_19
    invoke-virtual {p0}, Landroid/app/Activity;->finish()V

    :goto_1c
    return-void
.end method

.method public static $r8$lambda$1ZEJFKEHdmqCMuLNoY5NdzI_O3g(Lcom/etherealnymph/guanlan/MainActivity;Landroid/view/View;)V
    .registers 3

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    if-eqz p1, :cond_9

    const/4 v0, 0x3

    .line 1243
    invoke-virtual {p1, v0}, Landroid/view/View;->performHapticFeedback(I)Z

    .line 489
    :cond_9
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    if-eqz p0, :cond_10

    .line 490
    invoke-virtual {p0}, Landroid/webkit/WebView;->reload()V

    :cond_10
    return-void
.end method

.method public static synthetic $r8$lambda$1qVQ5BLith3H2hoUQu0Mp0KXHuo(Lcom/etherealnymph/guanlan/MainActivity;)V
    .registers 1

    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->updateNavButtons()V

    return-void
.end method

.method public static $r8$lambda$4Tplk5d4s2UMgy32L-Jqdi2pSHI(Lcom/etherealnymph/guanlan/MainActivity;Landroid/view/View;)V
    .registers 4

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    if-eqz p1, :cond_9

    const/4 v0, 0x3

    .line 1243
    invoke-virtual {p1, v0}, Landroid/view/View;->performHapticFeedback(I)Z

    .line 693
    :cond_9
    iget p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->currentSection:I

    const/4 v0, 0x1

    if-eq p1, v0, :cond_f

    goto :goto_21

    .line 696
    :cond_f
    iget-object p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    if-eqz p1, :cond_21

    invoke-virtual {p1}, Landroid/webkit/WebView;->getUrl()Ljava/lang/String;

    move-result-object p1

    const-string v1, "https://etherealnymph.github.io/web-projects/"

    invoke-static {p1, v1}, Lcom/etherealnymph/guanlan/MainActivity;->isSamePage(Ljava/lang/String;Ljava/lang/String;)Z

    move-result p1

    if-nez p1, :cond_20

    goto :goto_21

    :cond_20
    const/4 v0, 0x0

    .line 503
    :cond_21
    :goto_21
    invoke-direct {p0, v0}, Lcom/etherealnymph/guanlan/MainActivity;->openSection(I)V

    return-void
.end method

.method public static $r8$lambda$7GUNEd6uZLVmKlzcVnU95GV8thA(Lcom/etherealnymph/guanlan/MainActivity;Landroid/view/View;)V
    .registers 5

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    if-eqz p1, :cond_9

    const/4 v0, 0x3

    .line 1243
    invoke-virtual {p1, v0}, Landroid/view/View;->performHapticFeedback(I)Z

    .line 936
    :cond_9
    iget-object p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->lastFailedUrl:Ljava/lang/String;

    .line 937
    invoke-static {p1}, Landroid/text/TextUtils;->isEmpty(Ljava/lang/CharSequence;)Z

    move-result v0

    const/4 v1, 0x1

    if-eqz v0, :cond_1b

    .line 938
    iget p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->currentSection:I

    if-ne p1, v1, :cond_19

    const-string p1, "https://etherealnymph.github.io/web-projects/"

    goto :goto_1b

    :cond_19
    const-string p1, "https://etherealnymph.github.io/web-projects/insight-space/index.html"

    .line 940
    :cond_1b
    :goto_1b
    invoke-static {p1}, Lcom/etherealnymph/guanlan/MainActivity;->sectionForUrl(Ljava/lang/String;)I

    move-result v0

    const/4 v2, -0x1

    if-ne v0, v2, :cond_24

    .line 942
    iget v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->currentSection:I

    .line 944
    :cond_24
    iput v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->currentSection:I

    .line 945
    iput-object p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->pendingUrl:Ljava/lang/String;

    .line 946
    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->updateTabStyles()V

    .line 947
    invoke-direct {p0, v0, v1}, Lcom/etherealnymph/guanlan/MainActivity;->showLoadingOverlay(IZ)V

    .line 948
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    invoke-virtual {p0, p1}, Landroid/webkit/WebView;->loadUrl(Ljava/lang/String;)V

    return-void
.end method

.method public static synthetic $r8$lambda$EvzNQ3CyXTTiwmk7r-75XFzgblE(Lcom/etherealnymph/guanlan/MainActivity;)V
    .registers 2

    .line 496
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    if-eqz p0, :cond_8

    const/4 v0, 0x0

    .line 497
    invoke-virtual {p0, v0, v0}, Landroid/view/View;->scrollTo(II)V

    :cond_8
    return-void
.end method

.method public static synthetic $r8$lambda$G5_sNeQN0YByUOnOMfLM2NIXZZg(Lcom/etherealnymph/guanlan/MainActivity;IIIIIIII)V
    .registers 9

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    sub-int/2addr p3, p1

    sub-int/2addr p7, p5

    if-ne p3, p7, :cond_b

    sub-int/2addr p4, p2

    sub-int/2addr p8, p6

    if-eq p4, p8, :cond_e

    .line 701
    :cond_b
    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->applyChromeLayout()V

    :cond_e
    return-void
.end method

.method public static $r8$lambda$HuO-2RA8ZcIYZWLAkmGJ7gAk4D4(Lcom/etherealnymph/guanlan/MainActivity;Landroid/view/View;Landroid/view/MotionEvent;)Z
    .registers 9

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 828
    invoke-virtual {p2}, Landroid/view/MotionEvent;->getActionMasked()I

    move-result v0

    const/4 v1, 0x1

    const/4 v2, 0x0

    if-eqz v0, :cond_dd

    iget-object v3, p0, Lcom/etherealnymph/guanlan/MainActivity;->dragBounds:Landroid/graphics/Rect;

    if-eq v0, v1, :cond_89

    const/4 v4, 0x2

    if-eq v0, v4, :cond_22

    const/4 p2, 0x3

    if-eq v0, p2, :cond_18

    move v1, v2

    goto/16 :goto_f6

    .line 866
    :cond_18
    iput-boolean v2, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabDragging:Z

    .line 867
    invoke-virtual {p1, v2}, Landroid/view/View;->setPressed(Z)V

    .line 868
    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->placeFab()V

    goto/16 :goto_f6

    .line 838
    :cond_22
    invoke-virtual {p2}, Landroid/view/MotionEvent;->getRawX()F

    move-result v0

    iget v4, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabDownRawX:F

    sub-float/2addr v0, v4

    .line 839
    invoke-virtual {p2}, Landroid/view/MotionEvent;->getRawY()F

    move-result p2

    iget v4, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabDownRawY:F

    sub-float/2addr p2, v4

    .line 840
    iget-boolean v4, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabDragging:Z

    if-nez v4, :cond_46

    mul-float v4, v0, v0

    mul-float v5, p2, p2

    add-float/2addr v5, v4

    iget v4, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabTouchSlop:I

    mul-int/2addr v4, v4

    int-to-float v4, v4

    cmpl-float v4, v5, v4

    if-lez v4, :cond_46

    .line 842
    iput-boolean v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabDragging:Z

    .line 843
    invoke-virtual {p1, v2}, Landroid/view/View;->setPressed(Z)V

    .line 845
    :cond_46
    iget-boolean p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabDragging:Z

    if-eqz p1, :cond_f6

    .line 846
    iget p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabStartX:I

    invoke-static {v0}, Ljava/lang/Math;->round(F)I

    move-result v0

    add-int/2addr v0, p1

    iget p1, v3, Landroid/graphics/Rect;->left:I

    iget v2, v3, Landroid/graphics/Rect;->right:I

    .line 877
    invoke-static {v2, v0}, Ljava/lang/Math;->min(II)I

    move-result v0

    invoke-static {p1, v0}, Ljava/lang/Math;->max(II)I

    move-result p1

    .line 847
    iget v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabStartY:I

    invoke-static {p2}, Ljava/lang/Math;->round(F)I

    move-result p2

    add-int/2addr p2, v0

    iget v0, v3, Landroid/graphics/Rect;->top:I

    iget v2, v3, Landroid/graphics/Rect;->bottom:I

    .line 877
    invoke-static {v2, p2}, Ljava/lang/Math;->min(II)I

    move-result p2

    invoke-static {v0, p2}, Ljava/lang/Math;->max(II)I

    move-result p2

    .line 848
    iget v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabCurrentX:I

    if-ne p1, v0, :cond_78

    iget v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabCurrentY:I

    if-eq p2, v0, :cond_f6

    .line 817
    :cond_78
    iput p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabCurrentX:I

    .line 818
    iput p2, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabCurrentY:I

    .line 819
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->bottomBar:Landroid/view/View;

    int-to-float p1, p1

    invoke-virtual {v0, p1}, Landroid/view/View;->setTranslationX(F)V

    .line 820
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->bottomBar:Landroid/view/View;

    int-to-float p1, p2

    invoke-virtual {p0, p1}, Landroid/view/View;->setTranslationY(F)V

    goto :goto_f6

    .line 852
    :cond_89
    invoke-virtual {p1, v2}, Landroid/view/View;->setPressed(Z)V

    .line 853
    iget-boolean p2, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabDragging:Z

    if-eqz p2, :cond_d7

    .line 854
    iget p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabCurrentX:I

    invoke-virtual {v3}, Landroid/graphics/Rect;->centerX()I

    move-result p2

    if-lt p1, p2, :cond_9a

    move p1, v1

    goto :goto_9b

    :cond_9a
    move p1, v2

    :goto_9b
    iput-boolean p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabOnRight:Z

    .line 855
    invoke-virtual {v3}, Landroid/graphics/Rect;->height()I

    move-result p1

    if-nez p1, :cond_a6

    const/high16 p1, 0x3f800000    # 1.0f

    goto :goto_b2

    .line 856
    :cond_a6
    iget p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabCurrentY:I

    iget p2, v3, Landroid/graphics/Rect;->top:I

    sub-int/2addr p1, p2

    int-to-float p1, p1

    invoke-virtual {v3}, Landroid/graphics/Rect;->height()I

    move-result p2

    int-to-float p2, p2

    div-float/2addr p1, p2

    :goto_b2
    iput p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabYFraction:F

    const-string p1, "ui"

    .line 551
    invoke-virtual {p0, p1, v2}, Landroid/content/Context;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;

    move-result-object p1

    .line 552
    invoke-interface {p1}, Landroid/content/SharedPreferences;->edit()Landroid/content/SharedPreferences$Editor;

    move-result-object p1

    const-string p2, "fab_right"

    iget-boolean v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabOnRight:Z

    .line 553
    invoke-interface {p1, p2, v0}, Landroid/content/SharedPreferences$Editor;->putBoolean(Ljava/lang/String;Z)Landroid/content/SharedPreferences$Editor;

    move-result-object p1

    const-string p2, "fab_y"

    iget v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabYFraction:F

    .line 554
    invoke-interface {p1, p2, v0}, Landroid/content/SharedPreferences$Editor;->putFloat(Ljava/lang/String;F)Landroid/content/SharedPreferences$Editor;

    move-result-object p1

    .line 555
    invoke-interface {p1}, Landroid/content/SharedPreferences$Editor;->apply()V

    .line 858
    iput-boolean v2, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabDragging:Z

    .line 859
    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->placeFab()V

    goto :goto_f6

    .line 861
    :cond_d7
    iput-boolean v2, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabDragging:Z

    .line 862
    invoke-virtual {p1}, Landroid/view/View;->performClick()Z

    goto :goto_f6

    .line 830
    :cond_dd
    iput-boolean v2, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabDragging:Z

    .line 831
    iget v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabCurrentX:I

    iput v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabStartX:I

    .line 832
    iget v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabCurrentY:I

    iput v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabStartY:I

    .line 833
    invoke-virtual {p2}, Landroid/view/MotionEvent;->getRawX()F

    move-result v0

    iput v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabDownRawX:F

    .line 834
    invoke-virtual {p2}, Landroid/view/MotionEvent;->getRawY()F

    move-result p2

    iput p2, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabDownRawY:F

    .line 835
    invoke-virtual {p1, v1}, Landroid/view/View;->setPressed(Z)V

    :cond_f6
    :goto_f6
    return v1
.end method

.method public static synthetic $r8$lambda$IKflFQDRT5Rx0dTmcYWQzjX_fJs(Lcom/etherealnymph/guanlan/MainActivity;Ljava/lang/String;)V
    .registers 2

    .line 324
    invoke-direct {p0, p1}, Lcom/etherealnymph/guanlan/MainActivity;->copyToClipboard(Ljava/lang/String;)V

    return-void
.end method

.method public static synthetic $r8$lambda$JL5Yhhe_ZfLFkpFvGw74vI4GEfo(Lcom/etherealnymph/guanlan/MainActivity;ILandroid/view/KeyEvent;)Z
    .registers 6

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    const/4 v0, 0x1

    const/4 v1, 0x0

    if-eqz p2, :cond_17

    .line 513
    invoke-virtual {p2}, Landroid/view/KeyEvent;->getAction()I

    move-result v2

    if-nez v2, :cond_17

    .line 514
    invoke-virtual {p2}, Landroid/view/KeyEvent;->getKeyCode()I

    move-result p2

    const/16 v2, 0x42

    if-ne p2, v2, :cond_17

    move p2, v0

    goto :goto_18

    :cond_17
    move p2, v1

    :goto_18
    const/4 v2, 0x2

    if-eq p1, v2, :cond_23

    const/4 v2, 0x6

    if-eq p1, v2, :cond_23

    if-eqz p2, :cond_21

    goto :goto_23

    :cond_21
    move v0, v1

    goto :goto_26

    .line 518
    :cond_23
    :goto_23
    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->submitSearch()V

    :goto_26
    return v0
.end method

.method public static $r8$lambda$OaYUsSyKLNCh5qskD-sRtXM9T_I(Lcom/etherealnymph/guanlan/MainActivity;Landroid/view/View;)V
    .registers 3

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    if-eqz p1, :cond_9

    const/4 v0, 0x3

    .line 1243
    invoke-virtual {p1, v0}, Landroid/view/View;->performHapticFeedback(I)Z

    :cond_9
    const/4 p1, 0x1

    .line 530
    invoke-direct {p0, p1}, Lcom/etherealnymph/guanlan/MainActivity;->openSection(I)V

    return-void
.end method

.method public static synthetic $r8$lambda$Z9fjzvNMPiguSqaVXPwqkgGVZtI(Lcom/etherealnymph/guanlan/MainActivity;Landroid/view/WindowInsets;)V
    .registers 5

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 704
    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v1, 0x1e

    if-lt v0, v1, :cond_3d

    .line 706
    invoke-static {}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticApiModelOutline0;->m()I

    move-result v0

    invoke-static {}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticApiModelOutline0;->m$1()I

    move-result v1

    or-int/2addr v0, v1

    .line 705
    invoke-static {p1, v0}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticApiModelOutline0;->m(Landroid/view/WindowInsets;I)Landroid/graphics/Insets;

    move-result-object v0

    .line 707
    invoke-static {}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticApiModelOutline0;->m$2()I

    move-result v1

    invoke-static {p1, v1}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticApiModelOutline0;->m(Landroid/view/WindowInsets;I)Landroid/graphics/Insets;

    move-result-object v1

    .line 708
    iget v2, v0, Landroid/graphics/Insets;->top:I

    iput v2, p0, Lcom/etherealnymph/guanlan/MainActivity;->insetTop:I

    .line 709
    iget v2, v0, Landroid/graphics/Insets;->bottom:I

    iput v2, p0, Lcom/etherealnymph/guanlan/MainActivity;->insetBottom:I

    .line 710
    iget v2, v0, Landroid/graphics/Insets;->left:I

    iput v2, p0, Lcom/etherealnymph/guanlan/MainActivity;->insetLeft:I

    .line 711
    iget v0, v0, Landroid/graphics/Insets;->right:I

    iput v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->insetRight:I

    .line 712
    iget v0, v1, Landroid/graphics/Insets;->bottom:I

    iput v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->imeBottom:I

    .line 713
    invoke-static {}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticApiModelOutline0;->m$2()I

    move-result v0

    invoke-static {p1, v0}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticApiModelOutline0;->m(Landroid/view/WindowInsets;I)Z

    move-result p1

    iput-boolean p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->imeVisible:Z

    goto :goto_5a

    .line 715
    :cond_3d
    invoke-virtual {p1}, Landroid/view/WindowInsets;->getSystemWindowInsetTop()I

    move-result v0

    iput v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->insetTop:I

    .line 716
    invoke-virtual {p1}, Landroid/view/WindowInsets;->getSystemWindowInsetBottom()I

    move-result v0

    iput v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->insetBottom:I

    .line 717
    invoke-virtual {p1}, Landroid/view/WindowInsets;->getSystemWindowInsetLeft()I

    move-result v0

    iput v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->insetLeft:I

    .line 718
    invoke-virtual {p1}, Landroid/view/WindowInsets;->getSystemWindowInsetRight()I

    move-result p1

    iput p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->insetRight:I

    const/4 p1, 0x0

    .line 719
    iput p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->imeBottom:I

    .line 720
    iput-boolean p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->imeVisible:Z

    .line 722
    :goto_5a
    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->applyChromeLayout()V

    return-void
.end method

.method public static synthetic $r8$lambda$beRiLdueEro5dz-TGyP0mk-fBz8(Lcom/etherealnymph/guanlan/MainActivity;)V
    .registers 2

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 507
    invoke-static {p0}, Lcom/etherealnymph/guanlan/CrashLog;->show(Landroid/app/Activity;)Landroid/app/AlertDialog;

    move-result-object v0

    iput-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->displayDialog:Landroid/app/AlertDialog;

    return-void
.end method

.method public static $r8$lambda$irgj4QQgXruhRtatOEOCfuUQI14(Lcom/etherealnymph/guanlan/MainActivity;)V
    .registers 5

    .line 559
    iget-boolean v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchVisible:Z

    if-nez v0, :cond_6f

    .line 559
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchBar:Landroid/view/View;

    if-nez v0, :cond_9

    goto :goto_6f

    :cond_9
    const/4 v0, 0x1

    .line 562
    iput-boolean v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchVisible:Z

    .line 563
    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->applyChromeLayout()V

    .line 564
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchBar:Landroid/view/View;

    invoke-virtual {v0}, Landroid/view/View;->animate()Landroid/view/ViewPropertyAnimator;

    move-result-object v0

    invoke-virtual {v0}, Landroid/view/ViewPropertyAnimator;->cancel()V

    .line 565
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchBar:Landroid/view/View;

    const/4 v1, 0x0

    invoke-virtual {v0, v1}, Landroid/view/View;->setVisibility(I)V

    .line 566
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchBar:Landroid/view/View;

    const/4 v2, 0x0

    invoke-virtual {v0, v2}, Landroid/view/View;->setAlpha(F)V

    .line 567
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchBar:Landroid/view/View;

    invoke-virtual {v0}, Landroid/view/View;->animate()Landroid/view/ViewPropertyAnimator;

    move-result-object v0

    const/high16 v2, 0x3f800000    # 1.0f

    invoke-virtual {v0, v2}, Landroid/view/ViewPropertyAnimator;->alpha(F)Landroid/view/ViewPropertyAnimator;

    move-result-object v0

    const-wide/16 v2, 0x8c

    invoke-virtual {v0, v2, v3}, Landroid/view/ViewPropertyAnimator;->setDuration(J)Landroid/view/ViewPropertyAnimator;

    move-result-object v0

    invoke-virtual {v0}, Landroid/view/ViewPropertyAnimator;->start()V

    .line 569
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    if-nez v0, :cond_3f

    const/4 v0, 0x0

    goto :goto_43

    :cond_3f
    invoke-virtual {v0}, Landroid/webkit/WebView;->getUrl()Ljava/lang/String;

    move-result-object v0

    .line 570
    :goto_43
    iget-object v2, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchInput:Landroid/widget/EditText;

    if-nez v0, :cond_49

    const-string v0, ""

    :cond_49
    invoke-virtual {v2, v0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 571
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchInput:Landroid/widget/EditText;

    invoke-virtual {v0}, Landroid/widget/TextView;->length()I

    move-result v0

    if-lez v0, :cond_5d

    .line 572
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchInput:Landroid/widget/EditText;

    invoke-virtual {v0}, Landroid/widget/TextView;->length()I

    move-result v2

    invoke-virtual {v0, v1, v2}, Landroid/widget/EditText;->setSelection(II)V

    .line 574
    :cond_5d
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchInput:Landroid/widget/EditText;

    invoke-virtual {v0}, Landroid/view/View;->requestFocus()Z

    .line 575
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchBar:Landroid/view/View;

    new-instance v1, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda14;

    const/4 v2, 0x3

    invoke-direct {v1, p0, v2}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda14;-><init>(Ljava/lang/Object;I)V

    const-wide/16 v2, 0x78

    invoke-virtual {v0, v1, v2, v3}, Landroid/view/View;->postDelayed(Ljava/lang/Runnable;J)Z

    :cond_6f
    :goto_6f
    return-void
.end method

.method public static synthetic $r8$lambda$jcYlxn_TcXuYoEOl7N1Zn7LEAXU(Lcom/etherealnymph/guanlan/MainActivity;)V
    .registers 2

    .line 599
    iget-boolean v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchVisible:Z

    if-nez v0, :cond_d

    .line 599
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchBar:Landroid/view/View;

    if-eqz p0, :cond_d

    const/16 v0, 0x8

    .line 600
    invoke-virtual {p0, v0}, Landroid/view/View;->setVisibility(I)V

    :cond_d
    return-void
.end method

.method public static synthetic $r8$lambda$mEttroTYaliOySe2839QGcKdqKs(Lcom/etherealnymph/guanlan/MainActivity;)V
    .registers 1

    .line 510
    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->submitSearch()V

    return-void
.end method

.method public static synthetic $r8$lambda$r5PH989ESXKA62yBrSH6dQtZ2Q4(Lcom/etherealnymph/guanlan/MainActivity;)V
    .registers 3

    .line 576
    iget-boolean v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchVisible:Z

    if-eqz v0, :cond_19

    .line 576
    iget-boolean v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->destroyed:Z

    if-eqz v0, :cond_9

    goto :goto_19

    :cond_9
    const-string v0, "input_method"

    .line 580
    invoke-virtual {p0, v0}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/view/inputmethod/InputMethodManager;

    if-eqz v0, :cond_19

    .line 582
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchInput:Landroid/widget/EditText;

    const/4 v1, 0x1

    invoke-virtual {v0, p0, v1}, Landroid/view/inputmethod/InputMethodManager;->showSoftInput(Landroid/view/View;I)Z

    :cond_19
    :goto_19
    return-void
.end method

.method public static synthetic $r8$lambda$rXEeq19YWxrD8DnQXVTsMG3WhUw(Lcom/etherealnymph/guanlan/MainActivity;)V
    .registers 1

    .line 509
    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->hideSearchBar()V

    return-void
.end method

.method public static synthetic $r8$lambda$sVv4aiQ5SVxnlidVAJOr99c1slo(Lcom/etherealnymph/guanlan/MainActivity;)V
    .registers 3

    .line 168
    iget-boolean v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->pageLoading:Z

    if-nez v0, :cond_1e

    .line 168
    iget-boolean v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->destroyed:Z

    if-nez v0, :cond_1e

    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->pageProgress:Landroid/widget/ProgressBar;

    if-eqz p0, :cond_1e

    .line 169
    invoke-virtual {p0}, Landroid/view/View;->animate()Landroid/view/ViewPropertyAnimator;

    move-result-object p0

    const/4 v0, 0x0

    invoke-virtual {p0, v0}, Landroid/view/ViewPropertyAnimator;->alpha(F)Landroid/view/ViewPropertyAnimator;

    move-result-object p0

    const-wide/16 v0, 0xdc

    invoke-virtual {p0, v0, v1}, Landroid/view/ViewPropertyAnimator;->setDuration(J)Landroid/view/ViewPropertyAnimator;

    move-result-object p0

    invoke-virtual {p0}, Landroid/view/ViewPropertyAnimator;->start()V

    :cond_1e
    return-void
.end method

.method static bridge synthetic -$$Nest$fgetbottomBar(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/view/View;
    .registers 1

    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->bottomBar:Landroid/view/View;

    return-object p0
.end method

.method static bridge synthetic -$$Nest$fgetcurrentSection(Lcom/etherealnymph/guanlan/MainActivity;)I
    .registers 1

    iget p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->currentSection:I

    return p0
.end method

.method static bridge synthetic -$$Nest$fgetcustomView(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/view/View;
    .registers 1

    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->customView:Landroid/view/View;

    return-object p0
.end method

.method static bridge synthetic -$$Nest$fgetcustomViewContainer(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/widget/FrameLayout;
    .registers 1

    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->customViewContainer:Landroid/widget/FrameLayout;

    return-object p0
.end method

.method static bridge synthetic -$$Nest$fgetdestroyed(Lcom/etherealnymph/guanlan/MainActivity;)Z
    .registers 1

    iget-boolean p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->destroyed:Z

    return p0
.end method

.method static bridge synthetic -$$Nest$fgeterrorVisible(Lcom/etherealnymph/guanlan/MainActivity;)Z
    .registers 1

    iget-boolean p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->errorVisible:Z

    return p0
.end method

.method static bridge synthetic -$$Nest$fgetfilePathCallback(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/webkit/ValueCallback;
    .registers 1

    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->filePathCallback:Landroid/webkit/ValueCallback;

    return-object p0
.end method

.method static bridge synthetic -$$Nest$fgethasContent(Lcom/etherealnymph/guanlan/MainActivity;)Z
    .registers 1

    iget-boolean p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->hasContent:Z

    return p0
.end method

.method static bridge synthetic -$$Nest$fgethideProgressRunnable(Lcom/etherealnymph/guanlan/MainActivity;)Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda14;
    .registers 1

    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->hideProgressRunnable:Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda14;

    return-object p0
.end method

.method static bridge synthetic -$$Nest$fgetlastProgress(Lcom/etherealnymph/guanlan/MainActivity;)I
    .registers 1

    iget p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->lastProgress:I

    return p0
.end method

.method static bridge synthetic -$$Nest$fgetloadingOverlay(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/view/View;
    .registers 1

    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->loadingOverlay:Landroid/view/View;

    return-object p0
.end method

.method static bridge synthetic -$$Nest$fgetloadingPercent(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/widget/TextView;
    .registers 1

    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->loadingPercent:Landroid/widget/TextView;

    return-object p0
.end method

.method static bridge synthetic -$$Nest$fgetpageProgress(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/widget/ProgressBar;
    .registers 1

    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->pageProgress:Landroid/widget/ProgressBar;

    return-object p0
.end method

.method static bridge synthetic -$$Nest$fgetpendingUrl(Lcom/etherealnymph/guanlan/MainActivity;)Ljava/lang/String;
    .registers 1

    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->pendingUrl:Ljava/lang/String;

    return-object p0
.end method

.method static bridge synthetic -$$Nest$fgetreloadButton(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/widget/ImageButton;
    .registers 1

    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->reloadButton:Landroid/widget/ImageButton;

    return-object p0
.end method

.method static bridge synthetic -$$Nest$fgetroot(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/widget/FrameLayout;
    .registers 1

    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->root:Landroid/widget/FrameLayout;

    return-object p0
.end method

.method static bridge synthetic -$$Nest$fgetsearchVisible(Lcom/etherealnymph/guanlan/MainActivity;)Z
    .registers 1

    iget-boolean p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchVisible:Z

    return p0
.end method

.method static bridge synthetic -$$Nest$fgettopBar(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/view/View;
    .registers 1

    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->topBar:Landroid/view/View;

    return-object p0
.end method

.method static bridge synthetic -$$Nest$fgetwebView(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/webkit/WebView;
    .registers 1

    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    return-object p0
.end method

.method static bridge synthetic -$$Nest$fputbrowsingExternal(Lcom/etherealnymph/guanlan/MainActivity;)V
    .registers 2

    const/4 v0, 0x0

    iput-boolean v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->browsingExternal:Z

    return-void
.end method

.method static bridge synthetic -$$Nest$fputcustomView(Lcom/etherealnymph/guanlan/MainActivity;Landroid/view/View;)V
    .registers 2

    iput-object p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->customView:Landroid/view/View;

    return-void
.end method

.method static bridge synthetic -$$Nest$fputcustomViewCallback(Lcom/etherealnymph/guanlan/MainActivity;Landroid/webkit/WebChromeClient$CustomViewCallback;)V
    .registers 2

    iput-object p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->customViewCallback:Landroid/webkit/WebChromeClient$CustomViewCallback;

    return-void
.end method

.method static bridge synthetic -$$Nest$fputcustomViewContainer(Lcom/etherealnymph/guanlan/MainActivity;Landroid/widget/FrameLayout;)V
    .registers 2

    iput-object p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->customViewContainer:Landroid/widget/FrameLayout;

    return-void
.end method

.method static bridge synthetic -$$Nest$fputfilePathCallback(Lcom/etherealnymph/guanlan/MainActivity;Landroid/webkit/ValueCallback;)V
    .registers 2

    iput-object p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->filePathCallback:Landroid/webkit/ValueCallback;

    return-void
.end method

.method static bridge synthetic -$$Nest$fputhasContent(Lcom/etherealnymph/guanlan/MainActivity;)V
    .registers 2

    const/4 v0, 0x1

    iput-boolean v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->hasContent:Z

    return-void
.end method

.method static bridge synthetic -$$Nest$fputlastProgress(Lcom/etherealnymph/guanlan/MainActivity;I)V
    .registers 2

    iput p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->lastProgress:I

    return-void
.end method

.method static bridge synthetic -$$Nest$fputpageLoading(Lcom/etherealnymph/guanlan/MainActivity;Z)V
    .registers 2

    iput-boolean p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->pageLoading:Z

    return-void
.end method

.method static bridge synthetic -$$Nest$fputpendingUrl(Lcom/etherealnymph/guanlan/MainActivity;Ljava/lang/String;)V
    .registers 2

    iput-object p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->pendingUrl:Ljava/lang/String;

    return-void
.end method

.method static bridge synthetic -$$Nest$fputrendererGone(Lcom/etherealnymph/guanlan/MainActivity;)V
    .registers 2

    const/4 v0, 0x1

    iput-boolean v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->rendererGone:Z

    return-void
.end method

.method static bridge synthetic -$$Nest$mcleanupCustomView(Lcom/etherealnymph/guanlan/MainActivity;)V
    .registers 1

    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->cleanupCustomView()V

    return-void
.end method

.method static bridge synthetic -$$Nest$mdp(Lcom/etherealnymph/guanlan/MainActivity;I)I
    .registers 2

    invoke-direct {p0, p1}, Lcom/etherealnymph/guanlan/MainActivity;->dp(I)I

    move-result p0

    return p0
.end method

.method static -$$Nest$mhandleUri(Lcom/etherealnymph/guanlan/MainActivity;Landroid/net/Uri;)Z
    .registers 8

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    const/4 v0, 0x0

    if-nez p1, :cond_8

    goto/16 :goto_d7

    .line 1148
    :cond_8
    invoke-virtual {p1}, Landroid/net/Uri;->getScheme()Ljava/lang/String;

    move-result-object v1

    if-nez v1, :cond_10

    goto/16 :goto_d7

    .line 1152
    :cond_10
    sget-object v2, Ljava/util/Locale;->US:Ljava/util/Locale;

    invoke-virtual {v1, v2}, Ljava/lang/String;->toLowerCase(Ljava/util/Locale;)Ljava/lang/String;

    move-result-object v1

    const-string v2, "http"

    .line 1154
    invoke-virtual {v2, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v3

    const-string v4, "https"

    const/4 v5, 0x1

    if-nez v3, :cond_9b

    invoke-virtual {v4, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v3

    if-eqz v3, :cond_29

    goto/16 :goto_9b

    :cond_29
    const-string v0, "mailto"

    .line 1176
    invoke-virtual {v0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-nez v0, :cond_97

    const-string v0, "tel"

    invoke-virtual {v0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-nez v0, :cond_97

    const-string v0, "sms"

    invoke-virtual {v0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-nez v0, :cond_97

    const-string v0, "geo"

    .line 1177
    invoke-virtual {v0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-nez v0, :cond_97

    const-string v0, "market"

    invoke-virtual {v0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_52

    goto :goto_97

    :cond_52
    const-string v0, "intent"

    .line 1181
    invoke-virtual {v0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    const v2, 0x7f050037

    if-eqz v0, :cond_72

    .line 1183
    :try_start_5d
    invoke-virtual {p1}, Landroid/net/Uri;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-static {p1, v5}, Landroid/content/Intent;->parseUri(Ljava/lang/String;I)Landroid/content/Intent;

    move-result-object p1

    .line 1184
    invoke-virtual {p0, p1}, Landroid/content/Context;->startActivity(Landroid/content/Intent;)V
    :try_end_68
    .catch Ljava/lang/Exception; {:try_start_5d .. :try_end_68} :catch_6a

    goto/16 :goto_d6

    .line 1187
    :catch_6a
    invoke-virtual {p0, v2}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object p1

    invoke-direct {p0, p1}, Lcom/etherealnymph/guanlan/MainActivity;->showToast(Ljava/lang/String;)V

    goto :goto_d6

    :cond_72
    const-string v0, "javascript"

    .line 1192
    invoke-virtual {v0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-nez v0, :cond_8f

    const-string v0, "data"

    invoke-virtual {v0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-nez v0, :cond_8f

    const-string v0, "file"

    invoke-virtual {v0, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_8b

    goto :goto_8f

    .line 1197
    :cond_8b
    invoke-direct {p0, p1}, Lcom/etherealnymph/guanlan/MainActivity;->launchView(Landroid/net/Uri;)V

    goto :goto_d6

    .line 1193
    :cond_8f
    :goto_8f
    invoke-virtual {p0, v2}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object p1

    invoke-direct {p0, p1}, Lcom/etherealnymph/guanlan/MainActivity;->showToast(Ljava/lang/String;)V

    goto :goto_d6

    .line 1178
    :cond_97
    :goto_97
    invoke-direct {p0, p1}, Lcom/etherealnymph/guanlan/MainActivity;->launchView(Landroid/net/Uri;)V

    goto :goto_d6

    .line 1155
    :cond_9b
    :goto_9b
    invoke-static {p1}, Lcom/etherealnymph/guanlan/MainActivity;->isInternalHost(Landroid/net/Uri;)Z

    move-result v3

    if-eqz v3, :cond_c4

    .line 1156
    invoke-virtual {v2, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_c1

    .line 1157
    invoke-virtual {p1}, Landroid/net/Uri;->buildUpon()Landroid/net/Uri$Builder;

    move-result-object p1

    invoke-virtual {p1, v4}, Landroid/net/Uri$Builder;->scheme(Ljava/lang/String;)Landroid/net/Uri$Builder;

    move-result-object p1

    invoke-virtual {p1}, Landroid/net/Uri$Builder;->build()Landroid/net/Uri;

    move-result-object p1

    .line 1158
    iget-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    if-eqz v1, :cond_be

    .line 1159
    invoke-virtual {p1}, Landroid/net/Uri;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-virtual {v1, p1}, Landroid/webkit/WebView;->loadUrl(Ljava/lang/String;)V

    .line 1161
    :cond_be
    iput-boolean v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->browsingExternal:Z

    goto :goto_d6

    .line 1164
    :cond_c1
    iput-boolean v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->browsingExternal:Z

    goto :goto_d7

    .line 1167
    :cond_c4
    invoke-virtual {v2, v1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v1

    if-eqz v1, :cond_ce

    .line 1168
    invoke-direct {p0, p1}, Lcom/etherealnymph/guanlan/MainActivity;->launchView(Landroid/net/Uri;)V

    goto :goto_d6

    .line 1170
    :cond_ce
    iget-boolean v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->browsingExternal:Z

    if-eqz v1, :cond_d3

    goto :goto_d7

    .line 1173
    :cond_d3
    invoke-direct {p0, p1}, Lcom/etherealnymph/guanlan/MainActivity;->launchView(Landroid/net/Uri;)V

    :goto_d6
    move v0, v5

    :goto_d7
    return v0
.end method

.method static bridge synthetic -$$Nest$mhideErrorImmediately(Lcom/etherealnymph/guanlan/MainActivity;)V
    .registers 1

    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->hideErrorImmediately()V

    return-void
.end method

.method static -$$Nest$mhideLoadingOverlayNow(Lcom/etherealnymph/guanlan/MainActivity;)V
    .registers 2

    .line 980
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->loadingOverlay:Landroid/view/View;

    if-eqz v0, :cond_1b

    .line 980
    invoke-virtual {v0}, Landroid/view/View;->getVisibility()I

    move-result v0

    if-eqz v0, :cond_b

    goto :goto_1b

    .line 981
    :cond_b
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->loadingOverlay:Landroid/view/View;

    invoke-virtual {v0}, Landroid/view/View;->animate()Landroid/view/ViewPropertyAnimator;

    move-result-object v0

    invoke-virtual {v0}, Landroid/view/ViewPropertyAnimator;->cancel()V

    .line 982
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->loadingOverlay:Landroid/view/View;

    const/16 v0, 0x8

    invoke-virtual {p0, v0}, Landroid/view/View;->setVisibility(I)V

    :cond_1b
    :goto_1b
    return-void
.end method

.method static bridge synthetic -$$Nest$mhideSearchBar(Lcom/etherealnymph/guanlan/MainActivity;)V
    .registers 1

    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->hideSearchBar()V

    return-void
.end method

.method static bridge synthetic -$$Nest$misInternalHost(Lcom/etherealnymph/guanlan/MainActivity;Landroid/net/Uri;)Z
    .registers 2

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    invoke-static {p1}, Lcom/etherealnymph/guanlan/MainActivity;->isInternalHost(Landroid/net/Uri;)Z

    move-result p0

    return p0
.end method

.method static -$$Nest$mmatchPageTheme(Lcom/etherealnymph/guanlan/MainActivity;Landroid/webkit/WebView;Ljava/lang/String;)V
    .registers 4

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    if-eqz p2, :cond_30

    const-string v0, "https://etherealnymph.github.io/web-projects/"

    .line 1039
    invoke-virtual {p2, v0}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result p2

    if-nez p2, :cond_e

    goto :goto_30

    .line 1040
    :cond_e
    invoke-static {p0}, Lcom/etherealnymph/guanlan/CrashLog;->dark(Landroid/content/Context;)Z

    move-result p0

    if-eqz p0, :cond_17

    const-string p0, "dark"

    goto :goto_19

    :cond_17
    const-string p0, "light"

    .line 1041
    :goto_19
    new-instance p2, Ljava/lang/StringBuilder;

    const-string v0, "(() => {if (location.origin !== \'https://etherealnymph.github.io\' || !/^\\/web-projects\\/(?:index\\.html|insight-space\\/(?:index\\.html)?|portal\\/[^/]+\\.html)?$/.test(location.pathname)) return;const root=document.documentElement;if (root.hasAttribute(\'data-theme\')) root.dataset.theme=\'"

    invoke-direct {p2, v0}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {p2, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string p0, "\';})()"

    invoke-virtual {p2, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {p2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    const/4 p2, 0x0

    invoke-virtual {p1, p0, p2}, Landroid/webkit/WebView;->evaluateJavascript(Ljava/lang/String;Landroid/webkit/ValueCallback;)V

    :cond_30
    :goto_30
    return-void
.end method

.method static -$$Nest$mmatchesPendingUrl(Lcom/etherealnymph/guanlan/MainActivity;Ljava/lang/String;)Z
    .registers 3

    .line 1141
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->pendingUrl:Ljava/lang/String;

    .line 1141
    invoke-static {v0}, Landroid/text/TextUtils;->isEmpty(Ljava/lang/CharSequence;)Z

    move-result v0

    if-nez v0, :cond_13

    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->pendingUrl:Ljava/lang/String;

    invoke-static {p1, p0}, Lcom/etherealnymph/guanlan/MainActivity;->isSamePage(Ljava/lang/String;Ljava/lang/String;)Z

    move-result p0

    if-eqz p0, :cond_11

    goto :goto_13

    :cond_11
    const/4 p0, 0x0

    goto :goto_14

    :cond_13
    :goto_13
    const/4 p0, 0x1

    :goto_14
    return p0
.end method

.method static -$$Nest$mshowError(Lcom/etherealnymph/guanlan/MainActivity;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;I)V
    .registers 8

    .line 986
    iget-boolean v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->destroyed:Z

    if-nez v0, :cond_d5

    .line 986
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->errorOverlay:Landroid/widget/ScrollView;

    if-nez v0, :cond_a

    goto/16 :goto_d5

    :cond_a
    const/4 v0, 0x0

    .line 989
    iput-boolean v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->pageLoading:Z

    const/4 v1, 0x1

    .line 990
    iput-boolean v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->errorVisible:Z

    .line 991
    iput-object p3, p0, Lcom/etherealnymph/guanlan/MainActivity;->lastFailedUrl:Ljava/lang/String;

    .line 992
    iget-boolean v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchVisible:Z

    if-eqz v1, :cond_19

    .line 993
    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->hideSearchBar()V

    .line 995
    :cond_19
    iget-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->bottomBar:Landroid/view/View;

    const/16 v2, 0x8

    invoke-virtual {v1, v2}, Landroid/view/View;->setVisibility(I)V

    .line 980
    iget-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->loadingOverlay:Landroid/view/View;

    if-eqz v1, :cond_39

    invoke-virtual {v1}, Landroid/view/View;->getVisibility()I

    move-result v1

    if-eqz v1, :cond_2b

    goto :goto_39

    .line 981
    :cond_2b
    iget-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->loadingOverlay:Landroid/view/View;

    invoke-virtual {v1}, Landroid/view/View;->animate()Landroid/view/ViewPropertyAnimator;

    move-result-object v1

    invoke-virtual {v1}, Landroid/view/ViewPropertyAnimator;->cancel()V

    .line 982
    iget-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->loadingOverlay:Landroid/view/View;

    invoke-virtual {v1, v2}, Landroid/view/View;->setVisibility(I)V

    .line 998
    :cond_39
    :goto_39
    iget-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->pageProgress:Landroid/widget/ProgressBar;

    invoke-virtual {v1}, Landroid/view/View;->animate()Landroid/view/ViewPropertyAnimator;

    move-result-object v1

    invoke-virtual {v1}, Landroid/view/ViewPropertyAnimator;->cancel()V

    .line 999
    iget-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->pageProgress:Landroid/widget/ProgressBar;

    const/4 v2, 0x0

    invoke-virtual {v1, v2}, Landroid/view/View;->setAlpha(F)V

    .line 1001
    iget-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->errorTitle:Landroid/widget/TextView;

    invoke-virtual {v1, p1}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 1002
    iget-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->errorMessage:Landroid/widget/TextView;

    invoke-virtual {v1, p2}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 1004
    invoke-static {p3}, Landroid/text/TextUtils;->isEmpty(Ljava/lang/CharSequence;)Z

    move-result p2

    if-nez p2, :cond_69

    .line 1005
    invoke-static {p3}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object p2

    .line 1006
    invoke-virtual {p2}, Landroid/net/Uri;->getHost()Ljava/lang/String;

    move-result-object v1

    if-nez v1, :cond_64

    move-object p2, p3

    goto :goto_6b

    :cond_64
    invoke-virtual {p2}, Landroid/net/Uri;->getHost()Ljava/lang/String;

    move-result-object p2

    goto :goto_6b

    :cond_69
    const-string p2, "\u2014"

    :goto_6b
    const v1, 0x7f050016

    .line 1008
    filled-new-array {p2}, [Ljava/lang/Object;

    move-result-object p2

    invoke-virtual {p0, v1, p2}, Landroid/content/Context;->getString(I[Ljava/lang/Object;)Ljava/lang/String;

    move-result-object p2

    if-eqz p4, :cond_9b

    .line 1010
    invoke-static {p4}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object p4

    filled-new-array {p4}, [Ljava/lang/Object;

    move-result-object p4

    const v1, 0x7f05000f

    invoke-virtual {p0, v1, p4}, Landroid/content/Context;->getString(I[Ljava/lang/Object;)Ljava/lang/String;

    move-result-object p4

    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v1, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string p2, "   \u00b7   "

    invoke-virtual {v1, p2}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1, p4}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p2

    .line 1012
    :cond_9b
    iget-object p4, p0, Lcom/etherealnymph/guanlan/MainActivity;->errorTarget:Landroid/widget/TextView;

    invoke-virtual {p4, p2}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 1014
    iget-object p2, p0, Lcom/etherealnymph/guanlan/MainActivity;->errorOverlay:Landroid/widget/ScrollView;

    invoke-virtual {p2, v0, v0}, Landroid/widget/ScrollView;->scrollTo(II)V

    .line 1015
    iget-object p2, p0, Lcom/etherealnymph/guanlan/MainActivity;->errorOverlay:Landroid/widget/ScrollView;

    invoke-virtual {p2, v0}, Landroid/view/View;->setVisibility(I)V

    .line 1016
    iget-object p2, p0, Lcom/etherealnymph/guanlan/MainActivity;->errorOverlay:Landroid/widget/ScrollView;

    invoke-virtual {p2, v2}, Landroid/view/View;->setAlpha(F)V

    .line 1017
    iget-object p2, p0, Lcom/etherealnymph/guanlan/MainActivity;->errorOverlay:Landroid/widget/ScrollView;

    invoke-virtual {p2}, Landroid/view/View;->animate()Landroid/view/ViewPropertyAnimator;

    move-result-object p2

    const/high16 p4, 0x3f800000    # 1.0f

    invoke-virtual {p2, p4}, Landroid/view/ViewPropertyAnimator;->alpha(F)Landroid/view/ViewPropertyAnimator;

    move-result-object p2

    const-wide/16 v0, 0xc8

    invoke-virtual {p2, v0, v1}, Landroid/view/ViewPropertyAnimator;->setDuration(J)Landroid/view/ViewPropertyAnimator;

    move-result-object p2

    invoke-virtual {p2}, Landroid/view/ViewPropertyAnimator;->start()V

    .line 1018
    iget-object p2, p0, Lcom/etherealnymph/guanlan/MainActivity;->errorTitle:Landroid/widget/TextView;

    invoke-virtual {p2, p1}, Landroid/view/View;->announceForAccessibility(Ljava/lang/CharSequence;)V

    .line 1050
    invoke-static {p3}, Lcom/etherealnymph/guanlan/MainActivity;->sectionForUrl(Ljava/lang/String;)I

    move-result p1

    iput p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->currentSection:I

    .line 1051
    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->updateTabStyles()V

    .line 1021
    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->updateNavButtons()V

    :cond_d5
    :goto_d5
    return-void
.end method

.method static bridge synthetic -$$Nest$mshowLoadingOverlay(Lcom/etherealnymph/guanlan/MainActivity;I)V
    .registers 3

    const/4 v0, 0x1

    invoke-direct {p0, p1, v0}, Lcom/etherealnymph/guanlan/MainActivity;->showLoadingOverlay(IZ)V

    return-void
.end method

.method static bridge synthetic -$$Nest$mshowToast(Lcom/etherealnymph/guanlan/MainActivity;Ljava/lang/String;)V
    .registers 2

    invoke-direct {p0, p1}, Lcom/etherealnymph/guanlan/MainActivity;->showToast(Ljava/lang/String;)V

    return-void
.end method

.method static bridge synthetic -$$Nest$mupdateNavButtons(Lcom/etherealnymph/guanlan/MainActivity;)V
    .registers 1

    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->updateNavButtons()V

    return-void
.end method

.method static -$$Nest$mupdateNavButtonsSoon(Lcom/etherealnymph/guanlan/MainActivity;)V
    .registers 3

    .line 1117
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    if-eqz v0, :cond_e

    .line 1118
    iget-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->updateNavigation:Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda14;

    invoke-virtual {v0, v1}, Landroid/view/View;->removeCallbacks(Ljava/lang/Runnable;)Z

    .line 1119
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    invoke-virtual {p0, v1}, Landroid/view/View;->post(Ljava/lang/Runnable;)Z

    :cond_e
    return-void
.end method

.method static -$$Nest$mupdateSectionFromUrl(Lcom/etherealnymph/guanlan/MainActivity;Ljava/lang/String;)V
    .registers 2

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 1050
    invoke-static {p1}, Lcom/etherealnymph/guanlan/MainActivity;->sectionForUrl(Ljava/lang/String;)I

    move-result p1

    iput p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->currentSection:I

    .line 1051
    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->updateTabStyles()V

    return-void
.end method

.method public constructor <init>()V
    .registers 3

    .line 76
    invoke-direct {p0}, Landroid/app/Activity;-><init>()V

    const/4 v0, 0x1

    .line 126
    iput-boolean v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabOnRight:Z

    const/high16 v1, 0x3f800000    # 1.0f

    .line 127
    iput v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabYFraction:F

    .line 129
    new-instance v1, Landroid/graphics/Rect;

    invoke-direct {v1}, Landroid/graphics/Rect;-><init>()V

    iput-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->dragBounds:Landroid/graphics/Rect;

    const-string v1, "https://etherealnymph.github.io/web-projects/insight-space/index.html"

    .line 157
    iput-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->pendingUrl:Ljava/lang/String;

    const/4 v1, 0x0

    .line 159
    iput v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->currentSection:I

    .line 161
    new-instance v1, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda14;

    invoke-direct {v1, p0, v0}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda14;-><init>(Ljava/lang/Object;I)V

    iput-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->updateNavigation:Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda14;

    const/4 v0, -0x1

    .line 162
    iput v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->lastProgress:I

    const/high16 v0, -0x80000000

    .line 163
    iput v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->renderedSection:I

    .line 167
    new-instance v0, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda14;

    const/4 v1, 0x2

    invoke-direct {v0, p0, v1}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda14;-><init>(Ljava/lang/Object;I)V

    iput-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->hideProgressRunnable:Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda14;

    return-void
.end method

.method private applyChromeLayout()V
    .registers 9

    .line 729
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->root:Landroid/widget/FrameLayout;

    if-eqz v0, :cond_1a2

    iget-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    if-nez v1, :cond_a

    goto/16 :goto_1a2

    .line 733
    :cond_a
    iget-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->customView:Landroid/view/View;

    const/16 v2, 0x8

    if-eqz v1, :cond_20

    .line 734
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->topBar:Landroid/view/View;

    invoke-virtual {v0, v2}, Landroid/view/View;->setVisibility(I)V

    .line 735
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->bottomBar:Landroid/view/View;

    invoke-virtual {v0, v2}, Landroid/view/View;->setVisibility(I)V

    .line 736
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchBar:Landroid/view/View;

    invoke-virtual {p0, v2}, Landroid/view/View;->setVisibility(I)V

    return-void

    .line 740
    :cond_20
    invoke-virtual {v0}, Landroid/view/View;->getWidth()I

    move-result v0

    if-lez v0, :cond_2d

    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->root:Landroid/widget/FrameLayout;

    invoke-virtual {v0}, Landroid/view/View;->getWidth()I

    move-result v0

    goto :goto_37

    .line 741
    :cond_2d
    invoke-virtual {p0}, Landroid/content/Context;->getResources()Landroid/content/res/Resources;

    move-result-object v0

    invoke-virtual {v0}, Landroid/content/res/Resources;->getDisplayMetrics()Landroid/util/DisplayMetrics;

    move-result-object v0

    iget v0, v0, Landroid/util/DisplayMetrics;->widthPixels:I

    .line 742
    :goto_37
    iget v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->insetLeft:I

    const/16 v3, 0xc

    invoke-direct {p0, v3}, Lcom/etherealnymph/guanlan/MainActivity;->dp(I)I

    move-result v4

    add-int/2addr v1, v4

    sub-int/2addr v0, v1

    .line 743
    iget v4, p0, Lcom/etherealnymph/guanlan/MainActivity;->insetRight:I

    sub-int/2addr v0, v4

    invoke-direct {p0, v3}, Lcom/etherealnymph/guanlan/MainActivity;->dp(I)I

    move-result v3

    sub-int/2addr v0, v3

    const/4 v3, 0x1

    invoke-static {v3, v0}, Ljava/lang/Math;->max(II)I

    move-result v0

    const/16 v3, 0x16c

    .line 744
    invoke-direct {p0, v3}, Lcom/etherealnymph/guanlan/MainActivity;->dp(I)I

    move-result v3

    invoke-static {v0, v3}, Ljava/lang/Math;->min(II)I

    move-result v3

    const v4, 0x7f030002

    .line 745
    invoke-virtual {p0, v4}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;

    move-result-object v4

    const/16 v5, 0x130

    invoke-direct {p0, v5}, Lcom/etherealnymph/guanlan/MainActivity;->dp(I)I

    move-result v5

    const/4 v6, 0x0

    if-ge v3, v5, :cond_6a

    move v5, v2

    goto :goto_6b

    :cond_6a
    move v5, v6

    :goto_6b
    invoke-virtual {v4, v5}, Landroid/view/View;->setVisibility(I)V

    .line 746
    iget-object v4, p0, Lcom/etherealnymph/guanlan/MainActivity;->topBar:Landroid/view/View;

    const/4 v5, -0x2

    invoke-direct {p0, v4, v3, v5, v1}, Lcom/etherealnymph/guanlan/MainActivity;->setBarLayout(Landroid/view/View;III)V

    .line 747
    iget-object v3, p0, Lcom/etherealnymph/guanlan/MainActivity;->topBar:Landroid/view/View;

    iget-boolean v4, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchVisible:Z

    if-eqz v4, :cond_7c

    move v4, v2

    goto :goto_7d

    :cond_7c
    move v4, v6

    :goto_7d
    invoke-virtual {v3, v4}, Landroid/view/View;->setVisibility(I)V

    .line 748
    iget-object v3, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchBar:Landroid/view/View;

    const/16 v4, 0x208

    invoke-direct {p0, v4}, Lcom/etherealnymph/guanlan/MainActivity;->dp(I)I

    move-result v4

    invoke-static {v0, v4}, Ljava/lang/Math;->min(II)I

    move-result v0

    const/16 v4, 0x36

    invoke-direct {p0, v4}, Lcom/etherealnymph/guanlan/MainActivity;->dp(I)I

    move-result v4

    invoke-direct {p0, v3, v0, v4, v1}, Lcom/etherealnymph/guanlan/MainActivity;->setBarLayout(Landroid/view/View;III)V

    .line 750
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->bottomBar:Landroid/view/View;

    .line 751
    iget-boolean v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->imeVisible:Z

    if-nez v1, :cond_a3

    iget-boolean v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->errorVisible:Z

    if-nez v1, :cond_a3

    iget-boolean v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchVisible:Z

    if-eqz v1, :cond_a4

    :cond_a3
    move v6, v2

    .line 750
    :cond_a4
    invoke-virtual {v0, v6}, Landroid/view/View;->setVisibility(I)V

    .line 799
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->root:Landroid/widget/FrameLayout;

    invoke-virtual {v0}, Landroid/view/View;->getWidth()I

    move-result v0

    const/16 v1, 0x4c

    if-lez v0, :cond_101

    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->root:Landroid/widget/FrameLayout;

    invoke-virtual {v0}, Landroid/view/View;->getHeight()I

    move-result v0

    if-gtz v0, :cond_ba

    goto :goto_101

    :cond_ba
    const/16 v0, 0x40

    .line 800
    invoke-direct {p0, v0}, Lcom/etherealnymph/guanlan/MainActivity;->dp(I)I

    move-result v0

    iput v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabSize:I

    .line 801
    iget v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->insetLeft:I

    const/16 v3, 0xa

    invoke-direct {p0, v3}, Lcom/etherealnymph/guanlan/MainActivity;->dp(I)I

    move-result v4

    add-int/2addr v0, v4

    .line 802
    iget v4, p0, Lcom/etherealnymph/guanlan/MainActivity;->insetTop:I

    invoke-direct {p0, v1}, Lcom/etherealnymph/guanlan/MainActivity;->dp(I)I

    move-result v5

    add-int/2addr v4, v5

    .line 803
    iget-object v5, p0, Lcom/etherealnymph/guanlan/MainActivity;->root:Landroid/widget/FrameLayout;

    .line 804
    invoke-virtual {v5}, Landroid/view/View;->getWidth()I

    move-result v5

    iget v6, p0, Lcom/etherealnymph/guanlan/MainActivity;->insetRight:I

    sub-int/2addr v5, v6

    invoke-direct {p0, v3}, Lcom/etherealnymph/guanlan/MainActivity;->dp(I)I

    move-result v6

    sub-int/2addr v5, v6

    iget v6, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabSize:I

    sub-int/2addr v5, v6

    invoke-static {v0, v5}, Ljava/lang/Math;->max(II)I

    move-result v5

    iget-object v6, p0, Lcom/etherealnymph/guanlan/MainActivity;->root:Landroid/widget/FrameLayout;

    .line 805
    invoke-virtual {v6}, Landroid/view/View;->getHeight()I

    move-result v6

    iget v7, p0, Lcom/etherealnymph/guanlan/MainActivity;->insetBottom:I

    sub-int/2addr v6, v7

    invoke-direct {p0, v3}, Lcom/etherealnymph/guanlan/MainActivity;->dp(I)I

    move-result v3

    sub-int/2addr v6, v3

    iget v3, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabSize:I

    sub-int/2addr v6, v3

    invoke-static {v4, v6}, Ljava/lang/Math;->max(II)I

    move-result v3

    .line 803
    iget-object v6, p0, Lcom/etherealnymph/guanlan/MainActivity;->dragBounds:Landroid/graphics/Rect;

    invoke-virtual {v6, v0, v4, v5, v3}, Landroid/graphics/Rect;->set(IIII)V

    .line 753
    :cond_101
    :goto_101
    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->placeFab()V

    const/16 v0, 0x39

    .line 755
    invoke-direct {p0, v0}, Lcom/etherealnymph/guanlan/MainActivity;->dp(I)I

    move-result v0

    iget-object v3, p0, Lcom/etherealnymph/guanlan/MainActivity;->topBar:Landroid/view/View;

    invoke-virtual {v3}, Landroid/view/View;->getHeight()I

    move-result v3

    invoke-static {v0, v3}, Ljava/lang/Math;->max(II)I

    move-result v0

    .line 756
    iget v3, p0, Lcom/etherealnymph/guanlan/MainActivity;->insetTop:I

    const/4 v4, 0x6

    invoke-direct {p0, v4}, Lcom/etherealnymph/guanlan/MainActivity;->dp(I)I

    move-result v5

    add-int/2addr v3, v5

    add-int/2addr v3, v0

    invoke-direct {p0, v4}, Lcom/etherealnymph/guanlan/MainActivity;->dp(I)I

    move-result v0

    add-int/2addr v3, v0

    .line 757
    iget-boolean v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->imeVisible:Z

    if-eqz v0, :cond_12d

    .line 758
    iget v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->imeBottom:I

    invoke-direct {p0, v2}, Lcom/etherealnymph/guanlan/MainActivity;->dp(I)I

    move-result v4

    goto :goto_133

    .line 759
    :cond_12d
    iget v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->insetBottom:I

    invoke-direct {p0, v2}, Lcom/etherealnymph/guanlan/MainActivity;->dp(I)I

    move-result v4

    :goto_133
    add-int/2addr v0, v4

    .line 764
    iget-object v4, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    .line 765
    invoke-virtual {v4}, Landroid/view/View;->getLayoutParams()Landroid/view/ViewGroup$LayoutParams;

    move-result-object v4

    check-cast v4, Landroid/widget/FrameLayout$LayoutParams;

    .line 766
    iget v5, v4, Landroid/widget/FrameLayout$LayoutParams;->leftMargin:I

    iget v6, p0, Lcom/etherealnymph/guanlan/MainActivity;->insetLeft:I

    if-ne v5, v6, :cond_150

    iget v5, v4, Landroid/widget/FrameLayout$LayoutParams;->topMargin:I

    if-ne v5, v3, :cond_150

    iget v5, v4, Landroid/widget/FrameLayout$LayoutParams;->rightMargin:I

    iget v7, p0, Lcom/etherealnymph/guanlan/MainActivity;->insetRight:I

    if-ne v5, v7, :cond_150

    iget v5, v4, Landroid/widget/FrameLayout$LayoutParams;->bottomMargin:I

    if-eq v5, v0, :cond_15a

    .line 768
    :cond_150
    iget v5, p0, Lcom/etherealnymph/guanlan/MainActivity;->insetRight:I

    invoke-virtual {v4, v6, v3, v5, v0}, Landroid/view/ViewGroup$MarginLayoutParams;->setMargins(IIII)V

    .line 769
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    invoke-virtual {v0, v4}, Landroid/webkit/WebView;->setLayoutParams(Landroid/view/ViewGroup$LayoutParams;)V

    .line 772
    :cond_15a
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->loadingOverlay:Landroid/view/View;

    iget v3, p0, Lcom/etherealnymph/guanlan/MainActivity;->insetLeft:I

    const/16 v4, 0x1c

    .line 773
    invoke-direct {p0, v4}, Lcom/etherealnymph/guanlan/MainActivity;->dp(I)I

    move-result v5

    add-int/2addr v3, v5

    iget v5, p0, Lcom/etherealnymph/guanlan/MainActivity;->insetTop:I

    const/16 v6, 0x1e

    .line 774
    invoke-direct {p0, v6}, Lcom/etherealnymph/guanlan/MainActivity;->dp(I)I

    move-result v7

    add-int/2addr v5, v7

    iget v7, p0, Lcom/etherealnymph/guanlan/MainActivity;->insetRight:I

    .line 775
    invoke-direct {p0, v4}, Lcom/etherealnymph/guanlan/MainActivity;->dp(I)I

    move-result v4

    add-int/2addr v7, v4

    iget v4, p0, Lcom/etherealnymph/guanlan/MainActivity;->insetBottom:I

    .line 776
    invoke-direct {p0, v6}, Lcom/etherealnymph/guanlan/MainActivity;->dp(I)I

    move-result v6

    add-int/2addr v4, v6

    .line 772
    invoke-virtual {v0, v3, v5, v7, v4}, Landroid/view/View;->setPadding(IIII)V

    .line 778
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->errorOverlay:Landroid/widget/ScrollView;

    iget v3, p0, Lcom/etherealnymph/guanlan/MainActivity;->insetLeft:I

    .line 779
    invoke-direct {p0, v2}, Lcom/etherealnymph/guanlan/MainActivity;->dp(I)I

    move-result v4

    add-int/2addr v3, v4

    iget v4, p0, Lcom/etherealnymph/guanlan/MainActivity;->insetTop:I

    .line 780
    invoke-direct {p0, v1}, Lcom/etherealnymph/guanlan/MainActivity;->dp(I)I

    move-result v1

    add-int/2addr v4, v1

    iget v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->insetRight:I

    .line 781
    invoke-direct {p0, v2}, Lcom/etherealnymph/guanlan/MainActivity;->dp(I)I

    move-result v2

    add-int/2addr v1, v2

    iget v2, p0, Lcom/etherealnymph/guanlan/MainActivity;->insetBottom:I

    const/16 v5, 0x58

    .line 782
    invoke-direct {p0, v5}, Lcom/etherealnymph/guanlan/MainActivity;->dp(I)I

    move-result p0

    add-int/2addr v2, p0

    .line 778
    invoke-virtual {v0, v3, v4, v1, v2}, Landroid/view/View;->setPadding(IIII)V

    :cond_1a2
    :goto_1a2
    return-void
.end method

.method private bindViews()V
    .registers 2

    const v0, 0x7f030013

    .line 401
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;

    move-result-object v0

    check-cast v0, Landroid/widget/FrameLayout;

    iput-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->root:Landroid/widget/FrameLayout;

    const v0, 0x7f03001b

    .line 402
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;

    move-result-object v0

    check-cast v0, Landroid/webkit/WebView;

    iput-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    const v0, 0x7f03001a

    .line 403
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;

    move-result-object v0

    iput-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->topBar:Landroid/view/View;

    const/high16 v0, 0x7f030000

    .line 404
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;

    move-result-object v0

    iput-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->bottomBar:Landroid/view/View;

    const v0, 0x7f03000f

    .line 405
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;

    move-result-object v0

    iput-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->loadingOverlay:Landroid/view/View;

    const v0, 0x7f030009

    .line 406
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;

    move-result-object v0

    check-cast v0, Landroid/widget/ScrollView;

    iput-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->errorOverlay:Landroid/widget/ScrollView;

    const v0, 0x7f030012

    .line 407
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;

    move-result-object v0

    check-cast v0, Landroid/widget/ProgressBar;

    iput-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->pageProgress:Landroid/widget/ProgressBar;

    const v0, 0x7f030004

    .line 409
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;

    move-result-object v0

    check-cast v0, Landroid/widget/ImageButton;

    iput-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->backButton:Landroid/widget/ImageButton;

    const v0, 0x7f030005

    .line 410
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;

    move-result-object v0

    check-cast v0, Landroid/widget/ImageButton;

    iput-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->reloadButton:Landroid/widget/ImageButton;

    const v0, 0x7f030006

    .line 411
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;

    move-result-object v0

    check-cast v0, Landroid/widget/ImageButton;

    iput-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchButton:Landroid/widget/ImageButton;

    const v0, 0x7f030003

    .line 413
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;

    move-result-object v0

    check-cast v0, Landroid/widget/TextView;

    iput-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->brandSubtitle:Landroid/widget/TextView;

    const v0, 0x7f030011

    .line 414
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;

    move-result-object v0

    check-cast v0, Landroid/widget/TextView;

    iput-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->loadingTitle:Landroid/widget/TextView;

    const v0, 0x7f030010

    .line 415
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;

    move-result-object v0

    check-cast v0, Landroid/widget/TextView;

    iput-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->loadingPercent:Landroid/widget/TextView;

    const v0, 0x7f03000d

    .line 417
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;

    move-result-object v0

    check-cast v0, Landroid/widget/TextView;

    iput-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->errorTitle:Landroid/widget/TextView;

    const v0, 0x7f030008

    .line 418
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;

    move-result-object v0

    check-cast v0, Landroid/widget/TextView;

    iput-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->errorMessage:Landroid/widget/TextView;

    const v0, 0x7f03000c

    .line 419
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;

    move-result-object v0

    check-cast v0, Landroid/widget/TextView;

    iput-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->errorTarget:Landroid/widget/TextView;

    const v0, 0x7f03000b

    .line 420
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;

    move-result-object v0

    check-cast v0, Landroid/widget/TextView;

    iput-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->errorRetry:Landroid/widget/TextView;

    const v0, 0x7f03000a

    .line 421
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;

    move-result-object v0

    check-cast v0, Landroid/widget/TextView;

    iput-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->errorPortal:Landroid/widget/TextView;

    const v0, 0x7f030018

    .line 423
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;

    move-result-object v0

    check-cast v0, Landroid/widget/ImageView;

    iput-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->switchIcon:Landroid/widget/ImageView;

    const v0, 0x7f030019

    .line 424
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;

    move-result-object v0

    check-cast v0, Landroid/widget/TextView;

    iput-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->switchLabel:Landroid/widget/TextView;

    const v0, 0x7f030014

    .line 426
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;

    move-result-object v0

    iput-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchBar:Landroid/view/View;

    const v0, 0x7f030017

    .line 427
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;

    move-result-object v0

    check-cast v0, Landroid/widget/EditText;

    iput-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchInput:Landroid/widget/EditText;

    const v0, 0x7f030016

    .line 428
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;

    move-result-object v0

    check-cast v0, Landroid/widget/TextView;

    iput-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchGo:Landroid/widget/TextView;

    const v0, 0x7f030015

    .line 429
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;

    move-result-object v0

    check-cast v0, Landroid/widget/ImageButton;

    iput-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchClose:Landroid/widget/ImageButton;

    return-void
.end method

.method private cleanupCustomView()V
    .registers 5

    .line 1803
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->customViewContainer:Landroid/widget/FrameLayout;

    const/4 v1, 0x0

    if-eqz v0, :cond_15

    iget-object v2, p0, Lcom/etherealnymph/guanlan/MainActivity;->root:Landroid/widget/FrameLayout;

    if-eqz v2, :cond_15

    .line 1804
    invoke-virtual {v0}, Landroid/view/ViewGroup;->removeAllViews()V

    .line 1805
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->root:Landroid/widget/FrameLayout;

    iget-object v2, p0, Lcom/etherealnymph/guanlan/MainActivity;->customViewContainer:Landroid/widget/FrameLayout;

    invoke-virtual {v0, v2}, Landroid/view/ViewGroup;->removeView(Landroid/view/View;)V

    .line 1806
    iput-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->customViewContainer:Landroid/widget/FrameLayout;

    .line 1808
    :cond_15
    iput-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->customView:Landroid/view/View;

    .line 1809
    invoke-virtual {p0}, Landroid/app/Activity;->getWindow()Landroid/view/Window;

    move-result-object v0

    const/16 v1, 0x80

    invoke-virtual {v0, v1}, Landroid/view/Window;->clearFlags(I)V

    .line 1822
    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v1, 0x1e

    if-lt v0, v1, :cond_3b

    .line 1823
    invoke-virtual {p0}, Landroid/app/Activity;->getWindow()Landroid/view/Window;

    move-result-object v0

    invoke-static {v0}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticApiModelOutline0;->m(Landroid/view/Window;)Landroid/view/WindowInsetsController;

    move-result-object v0

    if-eqz v0, :cond_48

    .line 1825
    invoke-static {}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticApiModelOutline0;->m()I

    move-result v1

    invoke-static {v0, v1}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticApiModelOutline0;->m$2(Landroid/view/WindowInsetsController;I)V

    .line 1826
    invoke-static {v0}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticApiModelOutline0;->m$1(Landroid/view/WindowInsetsController;)V

    goto :goto_48

    .line 1832
    :cond_3b
    invoke-virtual {p0}, Landroid/app/Activity;->getWindow()Landroid/view/Window;

    move-result-object v0

    invoke-virtual {v0}, Landroid/view/Window;->getDecorView()Landroid/view/View;

    move-result-object v0

    const/16 v1, 0x700

    invoke-virtual {v0, v1}, Landroid/view/View;->setSystemUiVisibility(I)V

    .line 1811
    :cond_48
    :goto_48
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->topBar:Landroid/view/View;

    if-eqz v0, :cond_6b

    .line 1812
    iget-boolean v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchVisible:Z

    const/4 v2, 0x0

    const/16 v3, 0x8

    if-eqz v1, :cond_55

    move v1, v3

    goto :goto_56

    :cond_55
    move v1, v2

    :goto_56
    invoke-virtual {v0, v1}, Landroid/view/View;->setVisibility(I)V

    .line 1813
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->bottomBar:Landroid/view/View;

    .line 1814
    iget-boolean v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->imeVisible:Z

    if-nez v1, :cond_67

    iget-boolean v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->errorVisible:Z

    if-nez v1, :cond_67

    iget-boolean v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchVisible:Z

    if-eqz v1, :cond_68

    :cond_67
    move v2, v3

    .line 1813
    :cond_68
    invoke-virtual {v0, v2}, Landroid/view/View;->setVisibility(I)V

    .line 1816
    :cond_6b
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->root:Landroid/widget/FrameLayout;

    if-eqz p0, :cond_72

    .line 1817
    invoke-virtual {p0}, Landroid/view/View;->requestApplyInsets()V

    :cond_72
    return-void
.end method

.method private copyToClipboard(Ljava/lang/String;)V
    .registers 4

    .line 344
    invoke-static {p1}, Landroid/text/TextUtils;->isEmpty(Ljava/lang/CharSequence;)Z

    move-result v0

    if-eqz v0, :cond_7

    return-void

    :cond_7
    :try_start_7
    const-string v0, "clipboard"

    .line 349
    invoke-virtual {p0, v0}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/content/ClipboardManager;

    if-eqz v0, :cond_2d

    const-string v1, "Guanlan crash log"

    .line 351
    invoke-static {v1, p1}, Landroid/content/ClipData;->newPlainText(Ljava/lang/CharSequence;Ljava/lang/CharSequence;)Landroid/content/ClipData;

    move-result-object p1

    invoke-virtual {v0, p1}, Landroid/content/ClipboardManager;->setPrimaryClip(Landroid/content/ClipData;)V

    const-string p1, "\u9519\u8bef\u4fe1\u606f\u5df2\u590d\u5236"

    const/4 v0, 0x0

    .line 352
    invoke-static {p0, p1, v0}, Landroid/widget/Toast;->makeText(Landroid/content/Context;Ljava/lang/CharSequence;I)Landroid/widget/Toast;

    move-result-object p0

    invoke-virtual {p0}, Landroid/widget/Toast;->show()V
    :try_end_24
    .catchall {:try_start_7 .. :try_end_24} :catchall_25

    goto :goto_2d

    :catchall_25
    move-exception p0

    const-string p1, "Guanlan"

    const-string v0, "Could not copy crash log"

    .line 355
    invoke-static {p1, v0, p0}, Landroid/util/Log;->w(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)I

    :cond_2d
    :goto_2d
    return-void
.end method

.method private dp(I)I
    .registers 2

    int-to-float p1, p1

    .line 1252
    invoke-virtual {p0}, Landroid/content/Context;->getResources()Landroid/content/res/Resources;

    move-result-object p0

    invoke-virtual {p0}, Landroid/content/res/Resources;->getDisplayMetrics()Landroid/util/DisplayMetrics;

    move-result-object p0

    iget p0, p0, Landroid/util/DisplayMetrics;->density:F

    mul-float/2addr p1, p0

    invoke-static {p1}, Ljava/lang/Math;->round(F)I

    move-result p0

    return p0
.end method

.method private hideErrorImmediately()V
    .registers 4

    const/4 v0, 0x0

    .line 1025
    iput-boolean v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->errorVisible:Z

    .line 1026
    iget-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->errorOverlay:Landroid/widget/ScrollView;

    if-eqz v1, :cond_15

    .line 1027
    invoke-virtual {v1}, Landroid/view/View;->animate()Landroid/view/ViewPropertyAnimator;

    move-result-object v1

    invoke-virtual {v1}, Landroid/view/ViewPropertyAnimator;->cancel()V

    .line 1028
    iget-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->errorOverlay:Landroid/widget/ScrollView;

    const/16 v2, 0x8

    invoke-virtual {v1, v2}, Landroid/view/View;->setVisibility(I)V

    .line 1030
    :cond_15
    iget-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->bottomBar:Landroid/view/View;

    if-eqz v1, :cond_24

    iget-boolean v2, p0, Lcom/etherealnymph/guanlan/MainActivity;->imeVisible:Z

    if-nez v2, :cond_24

    iget-boolean p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchVisible:Z

    if-nez p0, :cond_24

    .line 1031
    invoke-virtual {v1, v0}, Landroid/view/View;->setVisibility(I)V

    :cond_24
    return-void
.end method

.method private hideSearchBar()V
    .registers 5

    .line 588
    iget-boolean v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchVisible:Z

    if-nez v0, :cond_5

    return-void

    :cond_5
    const/4 v0, 0x0

    .line 591
    iput-boolean v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchVisible:Z

    .line 1230
    invoke-virtual {p0}, Landroid/app/Activity;->getCurrentFocus()Landroid/view/View;

    move-result-object v1

    if-nez v1, :cond_f

    goto :goto_20

    :cond_f
    const-string v2, "input_method"

    .line 1235
    invoke-virtual {p0, v2}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v2

    check-cast v2, Landroid/view/inputmethod/InputMethodManager;

    if-eqz v2, :cond_20

    .line 1237
    invoke-virtual {v1}, Landroid/view/View;->getWindowToken()Landroid/os/IBinder;

    move-result-object v1

    invoke-virtual {v2, v1, v0}, Landroid/view/inputmethod/InputMethodManager;->hideSoftInputFromWindow(Landroid/os/IBinder;I)Z

    .line 593
    :cond_20
    :goto_20
    iget-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchInput:Landroid/widget/EditText;

    invoke-virtual {v1}, Landroid/view/View;->clearFocus()V

    .line 594
    iget-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchBar:Landroid/view/View;

    invoke-virtual {v1}, Landroid/view/View;->animate()Landroid/view/ViewPropertyAnimator;

    move-result-object v1

    invoke-virtual {v1}, Landroid/view/ViewPropertyAnimator;->cancel()V

    .line 595
    iget-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchBar:Landroid/view/View;

    invoke-virtual {v1}, Landroid/view/View;->animate()Landroid/view/ViewPropertyAnimator;

    move-result-object v1

    const/4 v2, 0x0

    .line 596
    invoke-virtual {v1, v2}, Landroid/view/ViewPropertyAnimator;->alpha(F)Landroid/view/ViewPropertyAnimator;

    move-result-object v1

    const-wide/16 v2, 0x78

    .line 597
    invoke-virtual {v1, v2, v3}, Landroid/view/ViewPropertyAnimator;->setDuration(J)Landroid/view/ViewPropertyAnimator;

    move-result-object v1

    new-instance v2, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda14;

    invoke-direct {v2, p0, v0}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda14;-><init>(Ljava/lang/Object;I)V

    .line 598
    invoke-virtual {v1, v2}, Landroid/view/ViewPropertyAnimator;->withEndAction(Ljava/lang/Runnable;)Landroid/view/ViewPropertyAnimator;

    move-result-object v0

    .line 603
    invoke-virtual {v0}, Landroid/view/ViewPropertyAnimator;->start()V

    .line 604
    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->applyChromeLayout()V

    return-void
.end method

.method private static isInternalHost(Landroid/net/Uri;)Z
    .registers 2

    .line 686
    invoke-virtual {p0}, Landroid/net/Uri;->getHost()Ljava/lang/String;

    move-result-object p0

    if-eqz p0, :cond_18

    const-string v0, "etherealnymph.github.io"

    .line 688
    invoke-virtual {v0, p0}, Ljava/lang/String;->equalsIgnoreCase(Ljava/lang/String;)Z

    move-result v0

    if-nez v0, :cond_16

    const-string v0, "www.etherealnymph.github.io"

    .line 689
    invoke-virtual {v0, p0}, Ljava/lang/String;->equalsIgnoreCase(Ljava/lang/String;)Z

    move-result p0

    if-eqz p0, :cond_18

    :cond_16
    const/4 p0, 0x1

    goto :goto_19

    :cond_18
    const/4 p0, 0x0

    :goto_19
    return p0
.end method

.method private static isSamePage(Ljava/lang/String;Ljava/lang/String;)Z
    .registers 3

    .line 1124
    invoke-static {p0}, Landroid/text/TextUtils;->isEmpty(Ljava/lang/CharSequence;)Z

    move-result v0

    if-nez v0, :cond_23

    invoke-static {p1}, Landroid/text/TextUtils;->isEmpty(Ljava/lang/CharSequence;)Z

    move-result v0

    if-eqz v0, :cond_d

    goto :goto_23

    .line 1127
    :cond_d
    invoke-virtual {p0, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-nez v0, :cond_21

    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->normalizedPage(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p0

    invoke-static {p1}, Lcom/etherealnymph/guanlan/MainActivity;->normalizedPage(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    invoke-virtual {p0, p1}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p0

    if-eqz p0, :cond_23

    :cond_21
    const/4 p0, 0x1

    goto :goto_24

    :cond_23
    :goto_23
    const/4 p0, 0x0

    :goto_24
    return p0
.end method

.method private launchView(Landroid/net/Uri;)V
    .registers 4

    .line 1202
    :try_start_0
    new-instance v0, Landroid/content/Intent;

    const-string v1, "android.intent.action.VIEW"

    invoke-direct {v0, v1, p1}, Landroid/content/Intent;-><init>(Ljava/lang/String;Landroid/net/Uri;)V

    const-string p1, "android.intent.category.BROWSABLE"

    .line 1203
    invoke-virtual {v0, p1}, Landroid/content/Intent;->addCategory(Ljava/lang/String;)Landroid/content/Intent;

    .line 1204
    invoke-virtual {p0, v0}, Landroid/content/Context;->startActivity(Landroid/content/Intent;)V

    const p1, 0x7f05001d

    .line 1205
    invoke-virtual {p0, p1}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object p1

    invoke-direct {p0, p1}, Lcom/etherealnymph/guanlan/MainActivity;->showToast(Ljava/lang/String;)V
    :try_end_19
    .catch Landroid/content/ActivityNotFoundException; {:try_start_0 .. :try_end_19} :catch_25
    .catch Ljava/lang/Exception; {:try_start_0 .. :try_end_19} :catch_1a

    goto :goto_2f

    :catch_1a
    const p1, 0x7f050037

    .line 1209
    invoke-virtual {p0, p1}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object p1

    invoke-direct {p0, p1}, Lcom/etherealnymph/guanlan/MainActivity;->showToast(Ljava/lang/String;)V

    goto :goto_2f

    :catch_25
    const p1, 0x7f050029

    .line 1207
    invoke-virtual {p0, p1}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object p1

    invoke-direct {p0, p1}, Lcom/etherealnymph/guanlan/MainActivity;->showToast(Ljava/lang/String;)V

    :goto_2f
    return-void
.end method

.method private loadInitialPage(Landroid/os/Bundle;)V
    .registers 6

    if-nez p1, :cond_4

    const/4 v0, 0x0

    goto :goto_a

    :cond_4
    const-string v0, "last_url"

    .line 227
    invoke-virtual {p1, v0}, Landroid/os/BaseBundle;->getString(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    :goto_a
    const-string v1, "https://etherealnymph.github.io/web-projects/insight-space/index.html"

    const/4 v2, 0x0

    if-eqz p1, :cond_2e

    .line 230
    iget-object v3, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    invoke-virtual {v3, p1}, Landroid/webkit/WebView;->restoreState(Landroid/os/Bundle;)Landroid/webkit/WebBackForwardList;

    move-result-object p1

    if-eqz p1, :cond_2e

    const/4 p1, 0x1

    .line 232
    iput-boolean p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->hasContent:Z

    .line 233
    invoke-static {v0}, Lcom/etherealnymph/guanlan/MainActivity;->sectionForUrl(Ljava/lang/String;)I

    move-result p1

    iput p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->currentSection:I

    if-nez v0, :cond_23

    move-object v0, v1

    .line 234
    :cond_23
    iput-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->pendingUrl:Ljava/lang/String;

    .line 235
    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->updateTabStyles()V

    .line 236
    iget p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->currentSection:I

    invoke-direct {p0, p1, v2}, Lcom/etherealnymph/guanlan/MainActivity;->showLoadingOverlay(IZ)V

    return-void

    :cond_2e
    if-eqz v0, :cond_44

    .line 242
    invoke-static {v0}, Lcom/etherealnymph/guanlan/MainActivity;->sectionForUrl(Ljava/lang/String;)I

    move-result p1

    iput p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->currentSection:I

    .line 243
    iput-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->pendingUrl:Ljava/lang/String;

    .line 244
    invoke-direct {p0, p1, v2}, Lcom/etherealnymph/guanlan/MainActivity;->showLoadingOverlay(IZ)V

    .line 245
    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->updateTabStyles()V

    .line 246
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    invoke-virtual {p0, v0}, Landroid/webkit/WebView;->loadUrl(Ljava/lang/String;)V

    goto :goto_53

    .line 248
    :cond_44
    iput v2, p0, Lcom/etherealnymph/guanlan/MainActivity;->currentSection:I

    .line 249
    iput-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->pendingUrl:Ljava/lang/String;

    .line 250
    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->updateTabStyles()V

    .line 251
    invoke-direct {p0, v2, v2}, Lcom/etherealnymph/guanlan/MainActivity;->showLoadingOverlay(IZ)V

    .line 252
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    invoke-virtual {p0, v1}, Landroid/webkit/WebView;->loadUrl(Ljava/lang/String;)V

    :goto_53
    return-void
.end method

.method private static normalizedPage(Ljava/lang/String;)Ljava/lang/String;
    .registers 5

    .line 1131
    invoke-static {p0}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object p0

    .line 1132
    invoke-virtual {p0}, Landroid/net/Uri;->getHost()Ljava/lang/String;

    move-result-object v0

    if-nez v0, :cond_d

    const-string v0, ""

    goto :goto_17

    :cond_d
    invoke-virtual {p0}, Landroid/net/Uri;->getHost()Ljava/lang/String;

    move-result-object v0

    sget-object v1, Ljava/util/Locale;->US:Ljava/util/Locale;

    invoke-virtual {v0, v1}, Ljava/lang/String;->toLowerCase(Ljava/util/Locale;)Ljava/lang/String;

    move-result-object v0

    .line 1133
    :goto_17
    invoke-virtual {p0}, Landroid/net/Uri;->getPath()Ljava/lang/String;

    move-result-object v1

    const-string v2, "/"

    if-nez v1, :cond_21

    move-object p0, v2

    goto :goto_25

    :cond_21
    invoke-virtual {p0}, Landroid/net/Uri;->getPath()Ljava/lang/String;

    move-result-object p0

    .line 1134
    :goto_25
    invoke-virtual {p0}, Ljava/lang/String;->length()I

    move-result v1

    const/4 v3, 0x1

    if-le v1, v3, :cond_3c

    invoke-virtual {p0, v2}, Ljava/lang/String;->endsWith(Ljava/lang/String;)Z

    move-result v1

    if-eqz v1, :cond_3c

    .line 1135
    invoke-virtual {p0}, Ljava/lang/String;->length()I

    move-result v1

    sub-int/2addr v1, v3

    const/4 v2, 0x0

    invoke-virtual {p0, v2, v1}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object p0

    .line 1137
    :cond_3c
    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method

.method private openSection(I)V
    .registers 6

    .line 912
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    if-nez v0, :cond_5

    return-void

    .line 916
    :cond_5
    iget-boolean v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchVisible:Z

    if-eqz v0, :cond_c

    .line 917
    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->hideSearchBar()V

    :cond_c
    const/4 v0, 0x0

    .line 919
    iput-boolean v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->browsingExternal:Z

    if-nez p1, :cond_14

    const-string v1, "https://etherealnymph.github.io/web-projects/insight-space/index.html"

    goto :goto_16

    :cond_14
    const-string v1, "https://etherealnymph.github.io/web-projects/"

    .line 922
    :goto_16
    iget-boolean v2, p0, Lcom/etherealnymph/guanlan/MainActivity;->errorVisible:Z

    if-nez v2, :cond_2c

    iget-object v2, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    invoke-virtual {v2}, Landroid/webkit/WebView;->getUrl()Ljava/lang/String;

    move-result-object v2

    invoke-static {v2, v1}, Lcom/etherealnymph/guanlan/MainActivity;->isSamePage(Ljava/lang/String;Ljava/lang/String;)Z

    move-result v2

    if-eqz v2, :cond_2c

    .line 923
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    invoke-virtual {p0, v0, v0}, Landroid/view/View;->scrollTo(II)V

    return-void

    .line 1230
    :cond_2c
    invoke-virtual {p0}, Landroid/app/Activity;->getCurrentFocus()Landroid/view/View;

    move-result-object v2

    if-nez v2, :cond_33

    goto :goto_44

    :cond_33
    const-string v3, "input_method"

    .line 1235
    invoke-virtual {p0, v3}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v3

    check-cast v3, Landroid/view/inputmethod/InputMethodManager;

    if-eqz v3, :cond_44

    .line 1237
    invoke-virtual {v2}, Landroid/view/View;->getWindowToken()Landroid/os/IBinder;

    move-result-object v2

    invoke-virtual {v3, v2, v0}, Landroid/view/inputmethod/InputMethodManager;->hideSoftInputFromWindow(Landroid/os/IBinder;I)Z

    .line 928
    :cond_44
    :goto_44
    iput p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->currentSection:I

    .line 929
    iput-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->pendingUrl:Ljava/lang/String;

    .line 930
    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->updateTabStyles()V

    const/4 v0, 0x1

    .line 931
    invoke-direct {p0, p1, v0}, Lcom/etherealnymph/guanlan/MainActivity;->showLoadingOverlay(IZ)V

    .line 932
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    invoke-virtual {p0, v1}, Landroid/webkit/WebView;->loadUrl(Ljava/lang/String;)V

    return-void
.end method

.method private placeFab()V
    .registers 6

    .line 809
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->bottomBar:Landroid/view/View;

    if-eqz v0, :cond_47

    iget v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabSize:I

    if-eqz v0, :cond_47

    iget-boolean v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabDragging:Z

    if-nez v0, :cond_47

    iget-boolean v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->destroyed:Z

    if-eqz v0, :cond_11

    goto :goto_47

    .line 810
    :cond_11
    iget-boolean v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabOnRight:Z

    iget-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->dragBounds:Landroid/graphics/Rect;

    if-eqz v0, :cond_1a

    iget v0, v1, Landroid/graphics/Rect;->right:I

    goto :goto_1c

    :cond_1a
    iget v0, v1, Landroid/graphics/Rect;->left:I

    .line 811
    :goto_1c
    iget v2, v1, Landroid/graphics/Rect;->top:I

    invoke-virtual {v1}, Landroid/graphics/Rect;->height()I

    move-result v3

    int-to-float v3, v3

    iget v4, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabYFraction:F

    mul-float/2addr v3, v4

    invoke-static {v3}, Ljava/lang/Math;->round(F)I

    move-result v3

    add-int/2addr v3, v2

    .line 812
    iget v2, v1, Landroid/graphics/Rect;->top:I

    iget v1, v1, Landroid/graphics/Rect;->bottom:I

    .line 877
    invoke-static {v1, v3}, Ljava/lang/Math;->min(II)I

    move-result v1

    invoke-static {v2, v1}, Ljava/lang/Math;->max(II)I

    move-result v1

    .line 817
    iput v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabCurrentX:I

    .line 818
    iput v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabCurrentY:I

    .line 819
    iget-object v2, p0, Lcom/etherealnymph/guanlan/MainActivity;->bottomBar:Landroid/view/View;

    int-to-float v0, v0

    invoke-virtual {v2, v0}, Landroid/view/View;->setTranslationX(F)V

    .line 820
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->bottomBar:Landroid/view/View;

    int-to-float v0, v1

    invoke-virtual {p0, v0}, Landroid/view/View;->setTranslationY(F)V

    :cond_47
    :goto_47
    return-void
.end method

.method private static sectionForUrl(Ljava/lang/String;)I
    .registers 6

    .line 1055
    invoke-static {p0}, Landroid/text/TextUtils;->isEmpty(Ljava/lang/CharSequence;)Z

    move-result v0

    const/4 v1, -0x1

    if-eqz v0, :cond_8

    return v1

    .line 1058
    :cond_8
    invoke-static {p0}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object p0

    .line 1059
    invoke-virtual {p0}, Landroid/net/Uri;->getHost()Ljava/lang/String;

    move-result-object v0

    .line 1060
    invoke-virtual {p0}, Landroid/net/Uri;->getPath()Ljava/lang/String;

    move-result-object v2

    if-nez v2, :cond_19

    const-string p0, ""

    goto :goto_1d

    :cond_19
    invoke-virtual {p0}, Landroid/net/Uri;->getPath()Ljava/lang/String;

    move-result-object p0

    :goto_1d
    if-nez v0, :cond_20

    return v1

    :cond_20
    const-string v2, "etherealnymph.github.io"

    .line 1064
    invoke-virtual {v2, v0}, Ljava/lang/String;->equalsIgnoreCase(Ljava/lang/String;)Z

    move-result v2

    const/4 v3, 0x0

    const/4 v4, 0x1

    if-nez v2, :cond_35

    const-string v2, "www.etherealnymph.github.io"

    .line 1065
    invoke-virtual {v2, v0}, Ljava/lang/String;->equalsIgnoreCase(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_33

    goto :goto_35

    :cond_33
    move v0, v3

    goto :goto_36

    :cond_35
    :goto_35
    move v0, v4

    :goto_36
    if-nez v0, :cond_39

    return v1

    :cond_39
    const-string v0, "/web-projects/insight-space"

    .line 1069
    invoke-virtual {p0, v0}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v0

    if-eqz v0, :cond_42

    return v3

    :cond_42
    const-string v0, "/web-projects"

    .line 1072
    invoke-virtual {p0, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-nez v0, :cond_54

    const-string v0, "/web-projects/"

    invoke-virtual {p0, v0}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result p0

    if-eqz p0, :cond_53

    goto :goto_54

    :cond_53
    return v1

    :cond_54
    :goto_54
    return v4
.end method

.method private setBarLayout(Landroid/view/View;III)V
    .registers 8

    .line 786
    invoke-virtual {p1}, Landroid/view/View;->getLayoutParams()Landroid/view/ViewGroup$LayoutParams;

    move-result-object v0

    check-cast v0, Landroid/widget/FrameLayout$LayoutParams;

    .line 787
    iget v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->insetTop:I

    const/4 v2, 0x6

    invoke-direct {p0, v2}, Lcom/etherealnymph/guanlan/MainActivity;->dp(I)I

    move-result p0

    add-int/2addr v1, p0

    .line 789
    iget p0, v0, Landroid/widget/FrameLayout$LayoutParams;->width:I

    const v2, 0x800033

    if-ne p0, p2, :cond_26

    iget p0, v0, Landroid/widget/FrameLayout$LayoutParams;->height:I

    if-ne p0, p3, :cond_26

    iget p0, v0, Landroid/widget/FrameLayout$LayoutParams;->leftMargin:I

    if-ne p0, p4, :cond_26

    iget p0, v0, Landroid/widget/FrameLayout$LayoutParams;->topMargin:I

    if-ne p0, v1, :cond_26

    iget p0, v0, Landroid/widget/FrameLayout$LayoutParams;->gravity:I

    if-ne p0, v2, :cond_26

    return-void

    .line 791
    :cond_26
    iput p2, v0, Landroid/widget/FrameLayout$LayoutParams;->width:I

    .line 792
    iput p3, v0, Landroid/widget/FrameLayout$LayoutParams;->height:I

    .line 793
    iput v2, v0, Landroid/widget/FrameLayout$LayoutParams;->gravity:I

    const/4 p0, 0x0

    .line 794
    invoke-virtual {v0, p4, v1, p0, p0}, Landroid/view/ViewGroup$MarginLayoutParams;->setMargins(IIII)V

    .line 795
    invoke-virtual {p1, v0}, Landroid/view/View;->setLayoutParams(Landroid/view/ViewGroup$LayoutParams;)V

    return-void
.end method

.method private setupChrome()V
    .registers 4

    .line 479
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->backButton:Landroid/widget/ImageButton;

    new-instance v1, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda13;

    const/4 v2, 0x1

    invoke-direct {v1, p0, v2}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda13;-><init>(Lcom/etherealnymph/guanlan/MainActivity;I)V

    invoke-virtual {v0, v1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 487
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->reloadButton:Landroid/widget/ImageButton;

    new-instance v1, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda13;

    const/4 v2, 0x3

    invoke-direct {v1, p0, v2}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda13;-><init>(Lcom/etherealnymph/guanlan/MainActivity;I)V

    invoke-virtual {v0, v1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    const v0, 0x7f030001

    .line 494
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;

    move-result-object v0

    .line 495
    new-instance v1, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda13;

    const/4 v2, 0x4

    invoke-direct {v1, p0, v2}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda13;-><init>(Lcom/etherealnymph/guanlan/MainActivity;I)V

    invoke-virtual {v0, v1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 501
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->bottomBar:Landroid/view/View;

    new-instance v1, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda13;

    const/4 v2, 0x5

    invoke-direct {v1, p0, v2}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda13;-><init>(Lcom/etherealnymph/guanlan/MainActivity;I)V

    invoke-virtual {v0, v1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    const v0, 0x7f030007

    .line 506
    invoke-virtual {p0, v0}, Landroid/app/Activity;->findViewById(I)Landroid/view/View;

    move-result-object v0

    new-instance v1, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda13;

    const/4 v2, 0x6

    invoke-direct {v1, p0, v2}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda13;-><init>(Lcom/etherealnymph/guanlan/MainActivity;I)V

    invoke-virtual {v0, v1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 508
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchButton:Landroid/widget/ImageButton;

    new-instance v1, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda13;

    const/4 v2, 0x7

    invoke-direct {v1, p0, v2}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda13;-><init>(Lcom/etherealnymph/guanlan/MainActivity;I)V

    invoke-virtual {v0, v1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 509
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchClose:Landroid/widget/ImageButton;

    new-instance v1, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda13;

    const/16 v2, 0x8

    invoke-direct {v1, p0, v2}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda13;-><init>(Lcom/etherealnymph/guanlan/MainActivity;I)V

    invoke-virtual {v0, v1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 510
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchGo:Landroid/widget/TextView;

    new-instance v1, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda13;

    const/16 v2, 0x9

    invoke-direct {v1, p0, v2}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda13;-><init>(Lcom/etherealnymph/guanlan/MainActivity;I)V

    invoke-virtual {v0, v1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 511
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchInput:Landroid/widget/EditText;

    new-instance v1, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda17;

    invoke-direct {v1, p0}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda17;-><init>(Lcom/etherealnymph/guanlan/MainActivity;)V

    invoke-virtual {v0, v1}, Landroid/widget/TextView;->setOnEditorActionListener(Landroid/widget/TextView$OnEditorActionListener;)V

    .line 524
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->errorRetry:Landroid/widget/TextView;

    new-instance v1, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda13;

    const/16 v2, 0xa

    invoke-direct {v1, p0, v2}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda13;-><init>(Lcom/etherealnymph/guanlan/MainActivity;I)V

    invoke-virtual {v0, v1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 528
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->errorPortal:Landroid/widget/TextView;

    new-instance v1, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda13;

    const/4 v2, 0x2

    invoke-direct {v1, p0, v2}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda13;-><init>(Lcom/etherealnymph/guanlan/MainActivity;I)V

    invoke-virtual {v0, v1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 824
    invoke-static {p0}, Landroid/view/ViewConfiguration;->get(Landroid/content/Context;)Landroid/view/ViewConfiguration;

    move-result-object v0

    invoke-virtual {v0}, Landroid/view/ViewConfiguration;->getScaledTouchSlop()I

    move-result v0

    iput v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabTouchSlop:I

    .line 826
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->bottomBar:Landroid/view/View;

    const/4 v1, 0x0

    invoke-virtual {v0, v2, v1}, Landroid/view/View;->setLayerType(ILandroid/graphics/Paint;)V

    .line 827
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->bottomBar:Landroid/view/View;

    new-instance v1, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda20;

    invoke-direct {v1, p0}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda20;-><init>(Lcom/etherealnymph/guanlan/MainActivity;)V

    invoke-virtual {v0, v1}, Landroid/view/View;->setOnTouchListener(Landroid/view/View$OnTouchListener;)V

    .line 534
    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->updateTabStyles()V

    .line 535
    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->updateNavButtons()V

    .line 536
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->pageProgress:Landroid/widget/ProgressBar;

    const/4 v0, 0x0

    invoke-virtual {p0, v0}, Landroid/view/View;->setAlpha(F)V

    return-void
.end method

.method private setupWebView()V
    .registers 7

    .line 433
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    const v1, 0x7f010011

    invoke-virtual {p0, v1}, Landroid/content/Context;->getColor(I)I

    move-result v1

    invoke-virtual {v0, v1}, Landroid/webkit/WebView;->setBackgroundColor(I)V

    .line 434
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    const/4 v1, 0x2

    invoke-virtual {v0, v1}, Landroid/webkit/WebView;->setOverScrollMode(I)V

    .line 435
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    const/4 v2, 0x0

    invoke-virtual {v0, v2}, Landroid/view/View;->setVerticalScrollBarEnabled(Z)V

    .line 436
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    invoke-virtual {v0, v2}, Landroid/view/View;->setHorizontalScrollBarEnabled(Z)V

    .line 437
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    const/4 v3, 0x1

    invoke-virtual {v0, v3}, Landroid/view/View;->setLongClickable(Z)V

    .line 439
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    invoke-virtual {v0}, Landroid/webkit/WebView;->getSettings()Landroid/webkit/WebSettings;

    move-result-object v0

    .line 440
    invoke-virtual {p0}, Landroid/content/Context;->getResources()Landroid/content/res/Resources;

    move-result-object v4

    invoke-virtual {v4}, Landroid/content/res/Resources;->getConfiguration()Landroid/content/res/Configuration;

    move-result-object v4

    iget v4, v4, Landroid/content/res/Configuration;->fontScale:F

    const/high16 v5, 0x42c80000    # 100.0f

    mul-float/2addr v4, v5

    invoke-static {v4}, Ljava/lang/Math;->round(F)I

    move-result v4

    invoke-virtual {v0, v4}, Landroid/webkit/WebSettings;->setTextZoom(I)V

    .line 441
    invoke-virtual {v0, v3}, Landroid/webkit/WebSettings;->setJavaScriptEnabled(Z)V

    .line 442
    invoke-virtual {v0, v3}, Landroid/webkit/WebSettings;->setDomStorageEnabled(Z)V

    .line 443
    invoke-virtual {v0, v3}, Landroid/webkit/WebSettings;->setDatabaseEnabled(Z)V

    .line 444
    invoke-virtual {v0, v2}, Landroid/webkit/WebSettings;->setGeolocationEnabled(Z)V

    .line 445
    invoke-virtual {v0, v2}, Landroid/webkit/WebSettings;->setAllowFileAccess(Z)V

    .line 446
    invoke-virtual {v0, v3}, Landroid/webkit/WebSettings;->setAllowContentAccess(Z)V

    .line 447
    invoke-virtual {v0, v2}, Landroid/webkit/WebSettings;->setAllowFileAccessFromFileURLs(Z)V

    .line 448
    invoke-virtual {v0, v2}, Landroid/webkit/WebSettings;->setAllowUniversalAccessFromFileURLs(Z)V

    .line 449
    invoke-virtual {v0, v3}, Landroid/webkit/WebSettings;->setLoadsImagesAutomatically(Z)V

    .line 450
    invoke-virtual {v0, v2}, Landroid/webkit/WebSettings;->setBlockNetworkImage(Z)V

    .line 451
    invoke-virtual {v0, v3}, Landroid/webkit/WebSettings;->setUseWideViewPort(Z)V

    .line 452
    invoke-virtual {v0, v3}, Landroid/webkit/WebSettings;->setLoadWithOverviewMode(Z)V

    .line 453
    invoke-virtual {v0, v3}, Landroid/webkit/WebSettings;->setSupportZoom(Z)V

    .line 454
    invoke-virtual {v0, v3}, Landroid/webkit/WebSettings;->setBuiltInZoomControls(Z)V

    .line 455
    invoke-virtual {v0, v2}, Landroid/webkit/WebSettings;->setDisplayZoomControls(Z)V

    .line 456
    invoke-virtual {v0, v2}, Landroid/webkit/WebSettings;->setSupportMultipleWindows(Z)V

    .line 457
    invoke-virtual {v0, v2}, Landroid/webkit/WebSettings;->setJavaScriptCanOpenWindowsAutomatically(Z)V

    .line 458
    invoke-virtual {v0, v3}, Landroid/webkit/WebSettings;->setMediaPlaybackRequiresUserGesture(Z)V

    .line 459
    invoke-virtual {v0, v3}, Landroid/webkit/WebSettings;->setMixedContentMode(I)V

    const/4 v4, -0x1

    .line 460
    invoke-virtual {v0, v4}, Landroid/webkit/WebSettings;->setCacheMode(I)V

    const-string v4, "UTF-8"

    .line 461
    invoke-virtual {v0, v4}, Landroid/webkit/WebSettings;->setDefaultTextEncodingName(Ljava/lang/String;)V

    .line 462
    invoke-virtual {v0, v2}, Landroid/webkit/WebSettings;->setSaveFormData(Z)V

    .line 463
    invoke-virtual {v0, v3}, Landroid/webkit/WebSettings;->setSafeBrowsingEnabled(Z)V

    .line 465
    invoke-static {}, Landroid/webkit/CookieManager;->getInstance()Landroid/webkit/CookieManager;

    move-result-object v0

    .line 466
    invoke-virtual {v0, v3}, Landroid/webkit/CookieManager;->setAcceptCookie(Z)V

    .line 467
    iget-object v4, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    invoke-virtual {v0, v4, v2}, Landroid/webkit/CookieManager;->setAcceptThirdPartyCookies(Landroid/webkit/WebView;Z)V

    .line 469
    invoke-virtual {p0}, Landroid/content/Context;->getApplicationInfo()Landroid/content/pm/ApplicationInfo;

    move-result-object v0

    iget v0, v0, Landroid/content/pm/ApplicationInfo;->flags:I

    and-int/2addr v0, v1

    if-eqz v0, :cond_9d

    .line 470
    invoke-static {v3}, Landroid/webkit/WebView;->setWebContentsDebuggingEnabled(Z)V

    .line 473
    :cond_9d
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    new-instance v1, Lcom/etherealnymph/guanlan/MainActivity$AppWebViewClient;

    invoke-direct {v1, p0}, Lcom/etherealnymph/guanlan/MainActivity$AppWebViewClient;-><init>(Lcom/etherealnymph/guanlan/MainActivity;)V

    invoke-virtual {v0, v1}, Landroid/webkit/WebView;->setWebViewClient(Landroid/webkit/WebViewClient;)V

    .line 474
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    new-instance v1, Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient;

    invoke-direct {v1, p0}, Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient;-><init>(Lcom/etherealnymph/guanlan/MainActivity;)V

    invoke-virtual {v0, v1}, Landroid/webkit/WebView;->setWebChromeClient(Landroid/webkit/WebChromeClient;)V

    .line 475
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    new-instance v1, Lcom/etherealnymph/guanlan/MainActivity$AppDownloadListener;

    invoke-direct {v1, p0}, Lcom/etherealnymph/guanlan/MainActivity$AppDownloadListener;-><init>(Lcom/etherealnymph/guanlan/MainActivity;)V

    invoke-virtual {v0, v1}, Landroid/webkit/WebView;->setDownloadListener(Landroid/webkit/DownloadListener;)V

    return-void
.end method

.method private showLoadingOverlay(IZ)V
    .registers 5

    .line 952
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->loadingOverlay:Landroid/view/View;

    if-nez v0, :cond_5

    return-void

    .line 955
    :cond_5
    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->hideErrorImmediately()V

    .line 956
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->loadingTitle:Landroid/widget/TextView;

    const/4 v1, 0x1

    if-ne p1, v1, :cond_11

    const p1, 0x7f050022

    goto :goto_1a

    :cond_11
    if-nez p1, :cond_17

    const p1, 0x7f05001f

    goto :goto_1a

    :cond_17
    const p1, 0x7f050023

    :goto_1a
    invoke-virtual {v0, p1}, Landroid/widget/TextView;->setText(I)V

    const/4 p1, -0x1

    .line 957
    iput p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->lastProgress:I

    .line 958
    iget-object p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->loadingPercent:Landroid/widget/TextView;

    const v0, 0x7f050021

    invoke-virtual {p1, v0}, Landroid/widget/TextView;->setText(I)V

    .line 959
    iget-object p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->loadingOverlay:Landroid/view/View;

    invoke-virtual {p1}, Landroid/view/View;->animate()Landroid/view/ViewPropertyAnimator;

    move-result-object p1

    invoke-virtual {p1}, Landroid/view/ViewPropertyAnimator;->cancel()V

    .line 960
    iget-object p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->loadingOverlay:Landroid/view/View;

    const/4 v0, 0x0

    invoke-virtual {p1, v0}, Landroid/view/View;->setVisibility(I)V

    const/high16 p1, 0x3f800000    # 1.0f

    if-eqz p2, :cond_55

    .line 962
    iget-object p2, p0, Lcom/etherealnymph/guanlan/MainActivity;->loadingOverlay:Landroid/view/View;

    const/4 v0, 0x0

    invoke-virtual {p2, v0}, Landroid/view/View;->setAlpha(F)V

    .line 963
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->loadingOverlay:Landroid/view/View;

    invoke-virtual {p0}, Landroid/view/View;->animate()Landroid/view/ViewPropertyAnimator;

    move-result-object p0

    invoke-virtual {p0, p1}, Landroid/view/ViewPropertyAnimator;->alpha(F)Landroid/view/ViewPropertyAnimator;

    move-result-object p0

    const-wide/16 p1, 0xa0

    invoke-virtual {p0, p1, p2}, Landroid/view/ViewPropertyAnimator;->setDuration(J)Landroid/view/ViewPropertyAnimator;

    move-result-object p0

    invoke-virtual {p0}, Landroid/view/ViewPropertyAnimator;->start()V

    goto :goto_5a

    .line 965
    :cond_55
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->loadingOverlay:Landroid/view/View;

    invoke-virtual {p0, p1}, Landroid/view/View;->setAlpha(F)V

    :goto_5a
    return-void
.end method

.method private showPreviousCrash(Ljava/lang/String;)V
    .registers 6

    .line 257
    invoke-direct {p0, p1}, Lcom/etherealnymph/guanlan/MainActivity;->copyToClipboard(Ljava/lang/String;)V

    .line 259
    invoke-virtual {p1}, Ljava/lang/String;->length()I

    move-result v0

    const/4 v1, 0x0

    const/16 v2, 0x640

    if-le v0, v2, :cond_21

    .line 260
    invoke-virtual {p1, v1, v2}, Ljava/lang/String;->substring(II)Ljava/lang/String;

    move-result-object p1

    new-instance v0, Ljava/lang/StringBuilder;

    invoke-direct {v0}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    const-string p1, "\n\u2026"

    invoke-virtual {v0, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v0}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    .line 262
    :cond_21
    new-instance v0, Landroid/app/AlertDialog$Builder;

    const/high16 v2, 0x7f060000

    invoke-direct {v0, p0, v2}, Landroid/app/AlertDialog$Builder;-><init>(Landroid/content/Context;I)V

    const-string v2, "\u4e0a\u6b21\u542f\u52a8\u672a\u5b8c\u6210"

    .line 263
    invoke-virtual {v0, v2}, Landroid/app/AlertDialog$Builder;->setTitle(Ljava/lang/CharSequence;)Landroid/app/AlertDialog$Builder;

    move-result-object v0

    new-instance v2, Ljava/lang/StringBuilder;

    const-string v3, "\u5d29\u6e83\u4fe1\u606f\u5df2\u590d\u5236\u5230\u526a\u8d34\u677f\uff0c\u53ef\u76f4\u63a5\u7c98\u8d34\u53d1\u9001\u3002\n\n"

    invoke-direct {v2, v3}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v2, p1}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v2}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p1

    .line 264
    invoke-virtual {v0, p1}, Landroid/app/AlertDialog$Builder;->setMessage(Ljava/lang/CharSequence;)Landroid/app/AlertDialog$Builder;

    move-result-object p1

    new-instance v0, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda18;

    invoke-direct {v0, p0, v1}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda18;-><init>(Ljava/lang/Object;I)V

    const-string v2, "\u7ee7\u7eed\u6253\u5f00"

    .line 265
    invoke-virtual {p1, v2, v0}, Landroid/app/AlertDialog$Builder;->setPositiveButton(Ljava/lang/CharSequence;Landroid/content/DialogInterface$OnClickListener;)Landroid/app/AlertDialog$Builder;

    move-result-object p1

    new-instance v0, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda18;

    const/4 v2, 0x1

    invoke-direct {v0, p0, v2}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda18;-><init>(Ljava/lang/Object;I)V

    const-string v2, "\u9000\u51fa"

    .line 269
    invoke-virtual {p1, v2, v0}, Landroid/app/AlertDialog$Builder;->setNegativeButton(Ljava/lang/CharSequence;Landroid/content/DialogInterface$OnClickListener;)Landroid/app/AlertDialog$Builder;

    move-result-object p1

    new-instance v0, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda19;

    invoke-direct {v0, p0, v1}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda19;-><init>(Ljava/lang/Object;I)V

    .line 270
    invoke-virtual {p1, v0}, Landroid/app/AlertDialog$Builder;->setOnCancelListener(Landroid/content/DialogInterface$OnCancelListener;)Landroid/app/AlertDialog$Builder;

    move-result-object p0

    .line 271
    invoke-virtual {p0}, Landroid/app/AlertDialog$Builder;->show()Landroid/app/AlertDialog;

    return-void
.end method

.method private showStartupFailure(Ljava/lang/Throwable;)V
    .registers 11

    const-string v0, "startup"

    .line 276
    invoke-static {p0, p1, v0}, Lcom/etherealnymph/guanlan/CrashLog;->write(Landroid/content/Context;Ljava/lang/Throwable;Ljava/lang/String;)V

    .line 279
    :try_start_5
    invoke-static {p0}, Lcom/etherealnymph/guanlan/CrashLog;->read(Landroid/content/Context;)Ljava/lang/String;

    move-result-object v0

    .line 280
    invoke-static {v0}, Landroid/text/TextUtils;->isEmpty(Ljava/lang/CharSequence;)Z

    move-result v1

    if-eqz v1, :cond_13

    .line 281
    invoke-static {p1}, Landroid/util/Log;->getStackTraceString(Ljava/lang/Throwable;)Ljava/lang/String;

    move-result-object v0

    .line 284
    :cond_13
    invoke-direct {p0, v0}, Lcom/etherealnymph/guanlan/MainActivity;->copyToClipboard(Ljava/lang/String;)V

    .line 286
    new-instance p1, Landroid/widget/LinearLayout;

    invoke-direct {p1, p0}, Landroid/widget/LinearLayout;-><init>(Landroid/content/Context;)V

    const/4 v1, 0x1

    .line 287
    invoke-virtual {p1, v1}, Landroid/widget/LinearLayout;->setOrientation(I)V

    const v2, 0x7f010003

    .line 288
    invoke-virtual {p0, v2}, Landroid/content/Context;->getColor(I)I

    move-result v2

    invoke-virtual {p1, v2}, Landroid/view/View;->setBackgroundColor(I)V

    const/16 v2, 0x14

    .line 289
    invoke-direct {p0, v2}, Lcom/etherealnymph/guanlan/MainActivity;->dp(I)I

    move-result v3

    const/16 v4, 0x2c

    invoke-direct {p0, v4}, Lcom/etherealnymph/guanlan/MainActivity;->dp(I)I

    move-result v4

    invoke-direct {p0, v2}, Lcom/etherealnymph/guanlan/MainActivity;->dp(I)I

    move-result v2

    const/16 v5, 0x18

    invoke-direct {p0, v5}, Lcom/etherealnymph/guanlan/MainActivity;->dp(I)I

    move-result v5

    invoke-virtual {p1, v3, v4, v2, v5}, Landroid/view/View;->setPadding(IIII)V

    .line 291
    new-instance v2, Landroid/widget/TextView;

    invoke-direct {v2, p0}, Landroid/widget/TextView;-><init>(Landroid/content/Context;)V

    const-string v3, "\u542f\u52a8\u6ca1\u6709\u5b8c\u6210"

    .line 292
    invoke-virtual {v2, v3}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    const v3, 0x7f01000d

    .line 293
    invoke-virtual {p0, v3}, Landroid/content/Context;->getColor(I)I

    move-result v3

    invoke-virtual {v2, v3}, Landroid/widget/TextView;->setTextColor(I)V

    const/high16 v3, 0x41a80000    # 21.0f

    const/4 v4, 0x2

    .line 294
    invoke-virtual {v2, v4, v3}, Landroid/widget/TextView;->setTextSize(IF)V

    const-string v3, "sans-serif-medium"

    .line 295
    invoke-static {v3, v1}, Landroid/graphics/Typeface;->create(Ljava/lang/String;I)Landroid/graphics/Typeface;

    move-result-object v3

    invoke-virtual {v2, v3}, Landroid/widget/TextView;->setTypeface(Landroid/graphics/Typeface;)V

    .line 296
    invoke-virtual {p1, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 298
    new-instance v2, Landroid/widget/TextView;

    invoke-direct {v2, p0}, Landroid/widget/TextView;-><init>(Landroid/content/Context;)V

    const-string v3, "\u9519\u8bef\u4fe1\u606f\u5df2\u590d\u5236\u5230\u526a\u8d34\u677f\u3002\u8bf7\u622a\u56fe\u6216\u7c98\u8d34\u53cd\u9988\uff0c\u65b9\u4fbf\u5b9a\u4f4d\u95ee\u9898\u3002"

    .line 299
    invoke-virtual {v2, v3}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    const v3, 0x7f01000e

    .line 300
    invoke-virtual {p0, v3}, Landroid/content/Context;->getColor(I)I

    move-result v5

    invoke-virtual {v2, v5}, Landroid/widget/TextView;->setTextColor(I)V

    const/high16 v5, 0x41500000    # 13.0f

    .line 301
    invoke-virtual {v2, v4, v5}, Landroid/widget/TextView;->setTextSize(IF)V

    const/16 v5, 0xa

    .line 302
    invoke-direct {p0, v5}, Lcom/etherealnymph/guanlan/MainActivity;->dp(I)I

    move-result v6

    const/16 v7, 0xe

    invoke-direct {p0, v7}, Lcom/etherealnymph/guanlan/MainActivity;->dp(I)I

    move-result v7

    const/4 v8, 0x0

    invoke-virtual {v2, v8, v6, v8, v7}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 303
    invoke-virtual {p1, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;)V

    .line 305
    new-instance v2, Landroid/widget/TextView;

    invoke-direct {v2, p0}, Landroid/widget/TextView;-><init>(Landroid/content/Context;)V

    .line 306
    invoke-virtual {v2, v0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 307
    invoke-virtual {p0, v3}, Landroid/content/Context;->getColor(I)I

    move-result v3

    invoke-virtual {v2, v3}, Landroid/widget/TextView;->setTextColor(I)V

    const/high16 v3, 0x41200000    # 10.0f

    .line 308
    invoke-virtual {v2, v4, v3}, Landroid/widget/TextView;->setTextSize(IF)V

    .line 309
    sget-object v3, Landroid/graphics/Typeface;->MONOSPACE:Landroid/graphics/Typeface;

    invoke-virtual {v2, v3}, Landroid/widget/TextView;->setTypeface(Landroid/graphics/Typeface;)V

    .line 310
    invoke-virtual {v2, v1}, Landroid/widget/TextView;->setTextIsSelectable(Z)V

    .line 311
    invoke-direct {p0, v5}, Lcom/etherealnymph/guanlan/MainActivity;->dp(I)I

    move-result v1

    invoke-direct {p0, v5}, Lcom/etherealnymph/guanlan/MainActivity;->dp(I)I

    move-result v3

    invoke-direct {p0, v5}, Lcom/etherealnymph/guanlan/MainActivity;->dp(I)I

    move-result v4

    invoke-direct {p0, v5}, Lcom/etherealnymph/guanlan/MainActivity;->dp(I)I

    move-result v5

    invoke-virtual {v2, v1, v3, v4, v5}, Landroid/widget/TextView;->setPadding(IIII)V

    .line 313
    new-instance v1, Landroid/widget/ScrollView;

    invoke-direct {v1, p0}, Landroid/widget/ScrollView;-><init>(Landroid/content/Context;)V

    const v3, 0x7f01000b

    .line 314
    invoke-virtual {p0, v3}, Landroid/content/Context;->getColor(I)I

    move-result v3

    invoke-virtual {v1, v3}, Landroid/view/View;->setBackgroundColor(I)V

    .line 315
    new-instance v3, Landroid/widget/FrameLayout$LayoutParams;

    const/4 v4, -0x2

    const/4 v5, -0x1

    invoke-direct {v3, v5, v4}, Landroid/widget/FrameLayout$LayoutParams;-><init>(II)V

    invoke-virtual {v1, v2, v3}, Landroid/widget/ScrollView;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 318
    new-instance v2, Landroid/widget/LinearLayout$LayoutParams;

    const/high16 v3, 0x3f800000    # 1.0f

    invoke-direct {v2, v5, v8, v3}, Landroid/widget/LinearLayout$LayoutParams;-><init>(IIF)V

    .line 320
    invoke-virtual {p1, v1, v2}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 322
    new-instance v1, Landroid/widget/Button;

    invoke-direct {v1, p0}, Landroid/widget/Button;-><init>(Landroid/content/Context;)V

    const-string v2, "\u518d\u6b21\u590d\u5236\u9519\u8bef\u4fe1\u606f"

    .line 323
    invoke-virtual {v1, v2}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 324
    new-instance v2, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda12;

    invoke-direct {v2, p0, v0}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda12;-><init>(Lcom/etherealnymph/guanlan/MainActivity;Ljava/lang/String;)V

    invoke-virtual {v1, v2}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 325
    new-instance v0, Landroid/widget/LinearLayout$LayoutParams;

    invoke-direct {v0, v5, v4}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {p1, v1, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 329
    new-instance v0, Landroid/widget/Button;

    invoke-direct {v0, p0}, Landroid/widget/Button;-><init>(Landroid/content/Context;)V

    const-string v1, "\u5173\u95ed\u5e94\u7528"

    .line 330
    invoke-virtual {v0, v1}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 331
    new-instance v1, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda13;

    invoke-direct {v1, p0, v8}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda13;-><init>(Lcom/etherealnymph/guanlan/MainActivity;I)V

    invoke-virtual {v0, v1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 332
    new-instance v1, Landroid/widget/LinearLayout$LayoutParams;

    invoke-direct {v1, v5, v4}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    invoke-virtual {p1, v0, v1}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 336
    invoke-virtual {p0, p1}, Landroid/app/Activity;->setContentView(Landroid/view/View;)V
    :try_end_11d
    .catchall {:try_start_5 .. :try_end_11d} :catchall_11e

    goto :goto_129

    :catchall_11e
    move-exception p1

    const-string v0, "Guanlan"

    const-string v1, "Could not show startup failure screen"

    .line 338
    invoke-static {v0, v1, p1}, Landroid/util/Log;->e(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)I

    .line 339
    invoke-virtual {p0}, Landroid/app/Activity;->finish()V

    :goto_129
    return-void
.end method

.method private showToast(Ljava/lang/String;)V
    .registers 3

    const/4 v0, 0x0

    .line 1248
    invoke-static {p0, p1, v0}, Landroid/widget/Toast;->makeText(Landroid/content/Context;Ljava/lang/CharSequence;I)Landroid/widget/Toast;

    move-result-object p0

    invoke-virtual {p0}, Landroid/widget/Toast;->show()V

    return-void
.end method

.method private submitSearch()V
    .registers 9

    .line 608
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchInput:Landroid/widget/EditText;

    invoke-virtual {v0}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/Object;->toString()Ljava/lang/String;

    move-result-object v0

    invoke-virtual {v0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v0

    .line 609
    invoke-static {v0}, Landroid/text/TextUtils;->isEmpty(Ljava/lang/CharSequence;)Z

    move-result v1

    if-eqz v1, :cond_1f

    const v0, 0x7f05002c

    .line 610
    invoke-virtual {p0, v0}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object v0

    invoke-direct {p0, v0}, Lcom/etherealnymph/guanlan/MainActivity;->showToast(Ljava/lang/String;)V

    return-void

    .line 613
    :cond_1f
    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->hideSearchBar()V

    .line 618
    iget-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    if-nez v1, :cond_28

    goto/16 :goto_130

    .line 621
    :cond_28
    invoke-virtual {v0}, Ljava/lang/String;->trim()Ljava/lang/String;

    move-result-object v0

    const-string v1, "/"

    .line 622
    invoke-virtual {v0, v1}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v2

    const/4 v3, 0x1

    if-nez v2, :cond_a9

    const-string v2, "web-projects/"

    invoke-virtual {v0, v2}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v2

    if-eqz v2, :cond_3f

    goto/16 :goto_a9

    .line 664
    :cond_3f
    invoke-static {v0}, Landroid/text/TextUtils;->isEmpty(Ljava/lang/CharSequence;)Z

    move-result v2

    const-string v4, "https://"

    if-eqz v2, :cond_48

    goto :goto_74

    .line 667
    :cond_48
    invoke-virtual {v0, v1}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v1

    if-eqz v1, :cond_4f

    goto :goto_86

    .line 670
    :cond_4f
    sget-object v1, Ljava/util/Locale;->US:Ljava/util/Locale;

    invoke-virtual {v0, v1}, Ljava/lang/String;->toLowerCase(Ljava/util/Locale;)Ljava/lang/String;

    move-result-object v1

    const-string v2, "http://"

    .line 671
    invoke-virtual {v1, v2}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v2

    if-nez v2, :cond_86

    .line 672
    invoke-virtual {v1, v4}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v2

    if-nez v2, :cond_86

    const-string v2, "www."

    .line 673
    invoke-virtual {v1, v2}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v2

    if-eqz v2, :cond_6c

    goto :goto_86

    :cond_6c
    const-string v2, " "

    .line 676
    invoke-virtual {v0, v2}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v2

    if-eqz v2, :cond_76

    :goto_74
    const/4 v1, 0x0

    goto :goto_87

    :cond_76
    const-string v2, "localhost"

    .line 679
    invoke-virtual {v1, v2}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result v1

    if-eqz v1, :cond_7f

    goto :goto_86

    :cond_7f
    const-string v1, "."

    .line 682
    invoke-virtual {v0, v1}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v1

    goto :goto_87

    :cond_86
    :goto_86
    move v1, v3

    :goto_87
    if-nez v1, :cond_9c

    .line 625
    invoke-static {v0}, Landroid/net/Uri;->encode(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    new-instance v1, Ljava/lang/StringBuilder;

    const-string v2, "https://cn.bing.com/search?q="

    invoke-direct {v1, v2}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    goto :goto_bf

    :cond_9c
    const-string v1, "://"

    .line 626
    invoke-virtual {v0, v1}, Ljava/lang/String;->contains(Ljava/lang/CharSequence;)Z

    move-result v1

    if-nez v1, :cond_bf

    .line 627
    invoke-virtual {v4, v0}, Ljava/lang/String;->concat(Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    goto :goto_bf

    :cond_a9
    :goto_a9
    const-string v1, "^/+"

    const-string v2, ""

    .line 623
    invoke-virtual {v0, v1, v2}, Ljava/lang/String;->replaceFirst(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v0

    new-instance v1, Ljava/lang/StringBuilder;

    const-string v2, "https://etherealnymph.github.io/"

    invoke-direct {v1, v2}, Ljava/lang/StringBuilder;-><init>(Ljava/lang/String;)V

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object v0

    :cond_bf
    :goto_bf
    const v1, 0x7f050030

    .line 632
    :try_start_c2
    invoke-static {v0}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object v2
    :try_end_c6
    .catchall {:try_start_c2 .. :try_end_c6} :catchall_129

    .line 637
    invoke-virtual {v2}, Landroid/net/Uri;->getScheme()Ljava/lang/String;

    move-result-object v4

    const-string v5, "http"

    .line 638
    invoke-virtual {v5, v4}, Ljava/lang/String;->equalsIgnoreCase(Ljava/lang/String;)Z

    move-result v6

    const-string v7, "https"

    if-eqz v6, :cond_eb

    invoke-static {v2}, Lcom/etherealnymph/guanlan/MainActivity;->isInternalHost(Landroid/net/Uri;)Z

    move-result v6

    if-eqz v6, :cond_eb

    .line 639
    invoke-virtual {v2}, Landroid/net/Uri;->buildUpon()Landroid/net/Uri$Builder;

    move-result-object v0

    invoke-virtual {v0, v7}, Landroid/net/Uri$Builder;->scheme(Ljava/lang/String;)Landroid/net/Uri$Builder;

    move-result-object v0

    invoke-virtual {v0}, Landroid/net/Uri$Builder;->build()Landroid/net/Uri;

    move-result-object v2

    .line 640
    invoke-virtual {v2}, Landroid/net/Uri;->toString()Ljava/lang/String;

    move-result-object v0

    move-object v4, v7

    .line 643
    :cond_eb
    invoke-virtual {v5, v4}, Ljava/lang/String;->equalsIgnoreCase(Ljava/lang/String;)Z

    move-result v5

    if-eqz v5, :cond_f5

    .line 645
    invoke-direct {p0, v2}, Lcom/etherealnymph/guanlan/MainActivity;->launchView(Landroid/net/Uri;)V

    goto :goto_130

    .line 648
    :cond_f5
    invoke-virtual {v7, v4}, Ljava/lang/String;->equalsIgnoreCase(Ljava/lang/String;)Z

    move-result v4

    if-eqz v4, :cond_121

    invoke-virtual {v2}, Landroid/net/Uri;->getHost()Ljava/lang/String;

    move-result-object v4

    invoke-static {v4}, Landroid/text/TextUtils;->isEmpty(Ljava/lang/CharSequence;)Z

    move-result v4

    if-eqz v4, :cond_106

    goto :goto_121

    .line 653
    :cond_106
    invoke-static {v2}, Lcom/etherealnymph/guanlan/MainActivity;->isInternalHost(Landroid/net/Uri;)Z

    move-result v1

    xor-int/2addr v1, v3

    .line 654
    iput-boolean v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->browsingExternal:Z

    .line 655
    invoke-static {v0}, Lcom/etherealnymph/guanlan/MainActivity;->sectionForUrl(Ljava/lang/String;)I

    move-result v1

    .line 656
    iput v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->currentSection:I

    .line 657
    iput-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->pendingUrl:Ljava/lang/String;

    .line 658
    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->updateTabStyles()V

    .line 659
    invoke-direct {p0, v1, v3}, Lcom/etherealnymph/guanlan/MainActivity;->showLoadingOverlay(IZ)V

    .line 660
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    invoke-virtual {p0, v0}, Landroid/webkit/WebView;->loadUrl(Ljava/lang/String;)V

    goto :goto_130

    .line 649
    :cond_121
    :goto_121
    invoke-virtual {p0, v1}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object v0

    invoke-direct {p0, v0}, Lcom/etherealnymph/guanlan/MainActivity;->showToast(Ljava/lang/String;)V

    goto :goto_130

    .line 634
    :catchall_129
    invoke-virtual {p0, v1}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object v0

    invoke-direct {p0, v0}, Lcom/etherealnymph/guanlan/MainActivity;->showToast(Ljava/lang/String;)V

    :goto_130
    return-void
.end method

.method private updateNavButtons()V
    .registers 3

    .line 1108
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    if-eqz v0, :cond_1f

    iget-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->backButton:Landroid/widget/ImageButton;

    if-nez v1, :cond_9

    goto :goto_1f

    .line 1111
    :cond_9
    invoke-virtual {v0}, Landroid/webkit/WebView;->canGoBack()Z

    move-result v0

    .line 1112
    iget-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->backButton:Landroid/widget/ImageButton;

    invoke-virtual {v1, v0}, Landroid/view/View;->setEnabled(Z)V

    .line 1113
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->backButton:Landroid/widget/ImageButton;

    if-eqz v0, :cond_19

    const/high16 v0, 0x3f800000    # 1.0f

    goto :goto_1c

    :cond_19
    const v0, 0x3e8f5c29    # 0.28f

    :goto_1c
    invoke-virtual {p0, v0}, Landroid/view/View;->setAlpha(F)V

    :cond_1f
    :goto_1f
    return-void
.end method

.method private updateTabStyles()V
    .registers 5

    .line 1079
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->switchIcon:Landroid/widget/ImageView;

    if-nez v0, :cond_5

    return-void

    .line 693
    :cond_5
    iget v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->currentSection:I

    const/4 v1, 0x1

    if-eq v0, v1, :cond_b

    goto :goto_1e

    .line 696
    :cond_b
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    if-eqz v0, :cond_1e

    invoke-virtual {v0}, Landroid/webkit/WebView;->getUrl()Ljava/lang/String;

    move-result-object v0

    const-string v2, "https://etherealnymph.github.io/web-projects/"

    invoke-static {v0, v2}, Lcom/etherealnymph/guanlan/MainActivity;->isSamePage(Ljava/lang/String;Ljava/lang/String;)Z

    move-result v0

    if-nez v0, :cond_1c

    goto :goto_1e

    :cond_1c
    const/4 v0, 0x0

    goto :goto_1f

    :cond_1e
    :goto_1e
    move v0, v1

    .line 1084
    :goto_1f
    iget v2, p0, Lcom/etherealnymph/guanlan/MainActivity;->renderedSection:I

    iget v3, p0, Lcom/etherealnymph/guanlan/MainActivity;->currentSection:I

    if-ne v2, v3, :cond_2a

    iget-boolean v2, p0, Lcom/etherealnymph/guanlan/MainActivity;->renderedOfferPortal:Z

    if-ne v2, v0, :cond_2a

    return-void

    .line 1085
    :cond_2a
    iput v3, p0, Lcom/etherealnymph/guanlan/MainActivity;->renderedSection:I

    .line 1086
    iput-boolean v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->renderedOfferPortal:Z

    .line 1087
    iget-object v2, p0, Lcom/etherealnymph/guanlan/MainActivity;->switchIcon:Landroid/widget/ImageView;

    if-eqz v0, :cond_36

    const v3, 0x7f02000e

    goto :goto_39

    :cond_36
    const v3, 0x7f020001

    :goto_39
    invoke-virtual {v2, v3}, Landroid/widget/ImageView;->setImageResource(I)V

    .line 1088
    iget-object v2, p0, Lcom/etherealnymph/guanlan/MainActivity;->switchLabel:Landroid/widget/TextView;

    if-eqz v0, :cond_44

    const v3, 0x7f050032

    goto :goto_47

    :cond_44
    const v3, 0x7f050031

    :goto_47
    invoke-virtual {v2, v3}, Landroid/widget/TextView;->setText(I)V

    .line 1091
    iget-object v2, p0, Lcom/etherealnymph/guanlan/MainActivity;->bottomBar:Landroid/view/View;

    if-eqz v0, :cond_52

    const v3, 0x7f050036

    goto :goto_55

    :cond_52
    const v3, 0x7f050034

    :goto_55
    invoke-virtual {p0, v3}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object v3

    invoke-virtual {v2, v3}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    .line 1093
    iget-object v2, p0, Lcom/etherealnymph/guanlan/MainActivity;->switchIcon:Landroid/widget/ImageView;

    const/4 v3, 0x0

    invoke-virtual {v2, v3}, Landroid/widget/ImageView;->setImageTintList(Landroid/content/res/ColorStateList;)V

    const/high16 v2, 0x7f010000

    if-eqz v0, :cond_70

    .line 1094
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->switchIcon:Landroid/widget/ImageView;

    invoke-virtual {p0, v2}, Landroid/content/Context;->getColor(I)I

    move-result v3

    invoke-virtual {v0, v3}, Landroid/widget/ImageView;->setColorFilter(I)V

    goto :goto_75

    .line 1095
    :cond_70
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->switchIcon:Landroid/widget/ImageView;

    invoke-virtual {v0}, Landroid/widget/ImageView;->clearColorFilter()V

    .line 1096
    :goto_75
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->switchLabel:Landroid/widget/TextView;

    invoke-virtual {p0, v2}, Landroid/content/Context;->getColor(I)I

    move-result v2

    invoke-virtual {v0, v2}, Landroid/widget/TextView;->setTextColor(I)V

    .line 1098
    iget v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->currentSection:I

    if-nez v0, :cond_8b

    .line 1099
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->brandSubtitle:Landroid/widget/TextView;

    const v0, 0x7f050005

    invoke-virtual {p0, v0}, Landroid/widget/TextView;->setText(I)V

    goto :goto_9e

    :cond_8b
    if-ne v0, v1, :cond_96

    .line 1101
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->brandSubtitle:Landroid/widget/TextView;

    const v0, 0x7f050006

    invoke-virtual {p0, v0}, Landroid/widget/TextView;->setText(I)V

    goto :goto_9e

    .line 1103
    :cond_96
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->brandSubtitle:Landroid/widget/TextView;

    const v0, 0x7f050008

    invoke-virtual {p0, v0}, Landroid/widget/TextView;->setText(I)V

    :goto_9e
    return-void
.end method


# virtual methods
.method protected final attachBaseContext(Landroid/content/Context;)V
    .registers 2

    .line 175
    invoke-super {p0, p1}, Landroid/app/Activity;->attachBaseContext(Landroid/content/Context;)V

    .line 176
    invoke-static {p0}, Lcom/etherealnymph/guanlan/CrashLog;->apply(Landroid/app/Activity;)V

    return-void
.end method

.method protected final onActivityResult(IILandroid/content/Intent;)V
    .registers 5

    .line 1297
    invoke-super {p0, p1, p2, p3}, Landroid/app/Activity;->onActivityResult(IILandroid/content/Intent;)V

    const/16 v0, 0x51a1

    if-eq p1, v0, :cond_8

    return-void

    .line 1301
    :cond_8
    iget-object p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->filePathCallback:Landroid/webkit/ValueCallback;

    if-nez p1, :cond_d

    return-void

    .line 1304
    :cond_d
    invoke-static {p2, p3}, Landroid/webkit/WebChromeClient$FileChooserParams;->parseResult(ILandroid/content/Intent;)[Landroid/net/Uri;

    move-result-object p1

    .line 1305
    iget-object p2, p0, Lcom/etherealnymph/guanlan/MainActivity;->filePathCallback:Landroid/webkit/ValueCallback;

    invoke-interface {p2, p1}, Landroid/webkit/ValueCallback;->onReceiveValue(Ljava/lang/Object;)V

    const/4 p1, 0x0

    .line 1306
    iput-object p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->filePathCallback:Landroid/webkit/ValueCallback;

    return-void
.end method

.method public final onBackPressed()V
    .registers 3

    .line 881
    iget-boolean v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->searchVisible:Z

    if-eqz v0, :cond_8

    .line 882
    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->hideSearchBar()V

    goto :goto_48

    .line 885
    :cond_8
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->customView:Landroid/view/View;

    if-eqz v0, :cond_1a

    .line 1794
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->customViewCallback:Landroid/webkit/WebChromeClient$CustomViewCallback;

    const/4 v1, 0x0

    .line 1795
    iput-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->customViewCallback:Landroid/webkit/WebChromeClient$CustomViewCallback;

    .line 1796
    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->cleanupCustomView()V

    if-eqz v0, :cond_48

    .line 1798
    invoke-interface {v0}, Landroid/webkit/WebChromeClient$CustomViewCallback;->onCustomViewHidden()V

    goto :goto_48

    .line 889
    :cond_1a
    iget-boolean v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->errorVisible:Z

    if-eqz v0, :cond_35

    .line 890
    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->hideErrorImmediately()V

    .line 891
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    if-eqz v0, :cond_31

    invoke-virtual {v0}, Landroid/webkit/WebView;->canGoBack()Z

    move-result v0

    if-eqz v0, :cond_31

    .line 892
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    invoke-virtual {p0}, Landroid/webkit/WebView;->goBack()V

    goto :goto_48

    .line 894
    :cond_31
    invoke-virtual {p0}, Landroid/app/Activity;->finish()V

    goto :goto_48

    .line 898
    :cond_35
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    if-eqz v0, :cond_45

    invoke-virtual {v0}, Landroid/webkit/WebView;->canGoBack()Z

    move-result v0

    if-eqz v0, :cond_45

    .line 899
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    invoke-virtual {p0}, Landroid/webkit/WebView;->goBack()V

    goto :goto_48

    .line 901
    :cond_45
    invoke-virtual {p0}, Landroid/app/Activity;->finish()V

    :cond_48
    :goto_48
    return-void
.end method

.method public final onConfigurationChanged(Landroid/content/res/Configuration;)V
    .registers 2

    .line 1274
    invoke-super {p0, p1}, Landroid/app/Activity;->onConfigurationChanged(Landroid/content/res/Configuration;)V

    .line 1275
    iget-object p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->root:Landroid/widget/FrameLayout;

    if-eqz p1, :cond_d

    .line 1276
    invoke-virtual {p1}, Landroid/view/View;->requestApplyInsets()V

    .line 1277
    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->applyChromeLayout()V

    :cond_d
    return-void
.end method

.method protected final onCreate(Landroid/os/Bundle;)V
    .registers 6

    .line 181
    invoke-super {p0, p1}, Landroid/app/Activity;->onCreate(Landroid/os/Bundle;)V

    .line 360
    :try_start_3
    invoke-virtual {p0}, Landroid/app/Activity;->getWindow()Landroid/view/Window;

    move-result-object v0

    const/high16 v1, -0x80000000

    .line 361
    invoke-virtual {v0, v1}, Landroid/view/Window;->addFlags(I)V

    const/4 v1, 0x0

    .line 362
    invoke-virtual {v0, v1}, Landroid/view/Window;->setStatusBarColor(I)V

    .line 363
    invoke-virtual {v0, v1}, Landroid/view/Window;->setNavigationBarColor(I)V

    const/16 v2, 0x10

    .line 364
    invoke-virtual {v0, v2}, Landroid/view/Window;->setSoftInputMode(I)V

    .line 367
    invoke-virtual {v0, v1}, Landroid/view/Window;->setNavigationBarContrastEnforced(Z)V

    .line 368
    invoke-virtual {v0, v1}, Landroid/view/Window;->setNavigationBarDividerColor(I)V

    .line 185
    invoke-static {p0}, Lcom/etherealnymph/guanlan/CrashLog;->readCurrent(Landroid/content/Context;)Ljava/lang/String;

    move-result-object v0

    if-eqz v0, :cond_28

    .line 187
    invoke-direct {p0, v0}, Lcom/etherealnymph/guanlan/MainActivity;->showPreviousCrash(Ljava/lang/String;)V
    :try_end_27
    .catchall {:try_start_3 .. :try_end_27} :catchall_d9

    return-void

    :cond_28
    const/high16 v0, 0x7f040000

    .line 192
    :try_start_2a
    invoke-virtual {p0, v0}, Landroid/app/Activity;->setContentView(I)V
    :try_end_2d
    .catchall {:try_start_2a .. :try_end_2d} :catchall_d4

    .line 374
    :try_start_2d
    invoke-virtual {p0}, Landroid/app/Activity;->getWindow()Landroid/view/Window;

    move-result-object v0

    .line 375
    sget v2, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v3, 0x1e

    if-lt v2, v3, :cond_51

    .line 376
    invoke-static {v0}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticApiModelOutline0;->m(Landroid/view/Window;)V

    .line 377
    invoke-static {v0}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticApiModelOutline0;->m(Landroid/view/Window;)Landroid/view/WindowInsetsController;

    move-result-object v0

    if-eqz v0, :cond_6d

    .line 381
    invoke-static {p0}, Lcom/etherealnymph/guanlan/CrashLog;->dark(Landroid/content/Context;)Z

    move-result v2

    if-eqz v2, :cond_48

    move v2, v1

    goto :goto_4a

    :cond_48
    const/16 v2, 0x18

    :goto_4a
    invoke-static {v0, v2}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticApiModelOutline0;->m$1(Landroid/view/WindowInsetsController;I)V

    .line 382
    invoke-static {v0}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticApiModelOutline0;->m(Landroid/view/WindowInsetsController;)V

    goto :goto_6d

    .line 386
    :cond_51
    invoke-virtual {v0}, Landroid/view/Window;->getDecorView()Landroid/view/View;

    move-result-object v0

    .line 390
    invoke-static {p0}, Lcom/etherealnymph/guanlan/CrashLog;->dark(Landroid/content/Context;)Z

    move-result v2

    if-eqz v2, :cond_5d

    move v2, v1

    goto :goto_5f

    :cond_5d
    const/16 v2, 0x2010

    :goto_5f
    or-int/lit16 v2, v2, 0x700

    .line 386
    invoke-virtual {v0, v2}, Landroid/view/View;->setSystemUiVisibility(I)V
    :try_end_64
    .catchall {:try_start_2d .. :try_end_64} :catchall_65

    goto :goto_6d

    :catchall_65
    move-exception v0

    :try_start_66
    const-string v2, "Guanlan"

    const-string v3, "Could not apply edge-to-edge window flags"

    .line 396
    invoke-static {v2, v3, v0}, Landroid/util/Log;->w(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)I

    .line 203
    :cond_6d
    :goto_6d
    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->bindViews()V

    .line 204
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->root:Landroid/widget/FrameLayout;

    invoke-static {v0}, Lcom/etherealnymph/guanlan/CrashLog;->fit(Landroid/widget/FrameLayout;)V

    const-string v0, "ui"

    .line 540
    invoke-virtual {p0, v0, v1}, Landroid/content/Context;->getSharedPreferences(Ljava/lang/String;I)Landroid/content/SharedPreferences;

    move-result-object v0

    const-string v1, "fab_right"

    const/4 v2, 0x1

    .line 541
    invoke-interface {v0, v1, v2}, Landroid/content/SharedPreferences;->getBoolean(Ljava/lang/String;Z)Z

    move-result v1

    iput-boolean v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabOnRight:Z

    const-string v1, "fab_y"

    const/high16 v2, 0x3f800000    # 1.0f

    .line 542
    invoke-interface {v0, v1, v2}, Landroid/content/SharedPreferences;->getFloat(Ljava/lang/String;F)F

    move-result v0

    iput v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabYFraction:F

    const/4 v1, 0x0

    cmpg-float v3, v0, v1

    if-gez v3, :cond_96

    .line 544
    iput v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabYFraction:F

    goto :goto_9c

    :cond_96
    cmpl-float v0, v0, v2

    if-lez v0, :cond_9c

    .line 546
    iput v2, p0, Lcom/etherealnymph/guanlan/MainActivity;->fabYFraction:F
    :try_end_9c
    .catchall {:try_start_66 .. :try_end_9c} :catchall_d9

    .line 207
    :cond_9c
    :goto_9c
    :try_start_9c
    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->setupWebView()V

    .line 208
    invoke-direct {p0}, Lcom/etherealnymph/guanlan/MainActivity;->setupChrome()V

    .line 700
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->root:Landroid/widget/FrameLayout;

    new-instance v1, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda15;

    invoke-direct {v1, p0}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda15;-><init>(Lcom/etherealnymph/guanlan/MainActivity;)V

    invoke-virtual {v0, v1}, Landroid/view/View;->addOnLayoutChangeListener(Landroid/view/View$OnLayoutChangeListener;)V

    .line 703
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->root:Landroid/widget/FrameLayout;

    new-instance v1, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda16;

    invoke-direct {v1, p0}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda16;-><init>(Lcom/etherealnymph/guanlan/MainActivity;)V

    invoke-virtual {v0, v1}, Landroid/view/View;->setOnApplyWindowInsetsListener(Landroid/view/View$OnApplyWindowInsetsListener;)V

    .line 725
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->root:Landroid/widget/FrameLayout;

    invoke-virtual {v0}, Landroid/view/View;->requestApplyInsets()V
    :try_end_bb
    .catchall {:try_start_9c .. :try_end_bb} :catchall_cf

    .line 215
    :try_start_bb
    invoke-direct {p0, p1}, Lcom/etherealnymph/guanlan/MainActivity;->loadInitialPage(Landroid/os/Bundle;)V

    if-eqz p1, :cond_dd

    const-string v0, "display"

    .line 216
    invoke-virtual {p1, v0}, Landroid/os/BaseBundle;->getBoolean(Ljava/lang/String;)Z

    move-result p1

    if-eqz p1, :cond_dd

    .line 217
    invoke-static {p0}, Lcom/etherealnymph/guanlan/CrashLog;->show(Landroid/app/Activity;)Landroid/app/AlertDialog;

    move-result-object p1

    iput-object p1, p0, Lcom/etherealnymph/guanlan/MainActivity;->displayDialog:Landroid/app/AlertDialog;

    goto :goto_dd

    :catchall_cf
    move-exception p1

    .line 211
    invoke-direct {p0, p1}, Lcom/etherealnymph/guanlan/MainActivity;->showStartupFailure(Ljava/lang/Throwable;)V

    return-void

    :catchall_d4
    move-exception p1

    .line 194
    invoke-direct {p0, p1}, Lcom/etherealnymph/guanlan/MainActivity;->showStartupFailure(Ljava/lang/Throwable;)V
    :try_end_d8
    .catchall {:try_start_bb .. :try_end_d8} :catchall_d9

    return-void

    :catchall_d9
    move-exception p1

    .line 220
    invoke-direct {p0, p1}, Lcom/etherealnymph/guanlan/MainActivity;->showStartupFailure(Ljava/lang/Throwable;)V

    :cond_dd
    :goto_dd
    return-void
.end method

.method protected final onDestroy()V
    .registers 4

    const/4 v0, 0x1

    .line 1311
    iput-boolean v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->destroyed:Z

    .line 1312
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->displayDialog:Landroid/app/AlertDialog;

    if-eqz v0, :cond_a

    invoke-virtual {v0}, Landroid/app/Dialog;->dismiss()V

    .line 1313
    :cond_a
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    if-eqz v0, :cond_13

    iget-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->updateNavigation:Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda14;

    invoke-virtual {v0, v1}, Landroid/view/View;->removeCallbacks(Ljava/lang/Runnable;)Z

    .line 1314
    :cond_13
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->pageProgress:Landroid/widget/ProgressBar;

    if-eqz v0, :cond_1c

    iget-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->hideProgressRunnable:Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda14;

    invoke-virtual {v0, v1}, Landroid/view/View;->removeCallbacks(Ljava/lang/Runnable;)Z

    .line 1315
    :cond_1c
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->filePathCallback:Landroid/webkit/ValueCallback;

    const/4 v1, 0x0

    if-eqz v0, :cond_26

    .line 1316
    invoke-interface {v0, v1}, Landroid/webkit/ValueCallback;->onReceiveValue(Ljava/lang/Object;)V

    .line 1317
    iput-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->filePathCallback:Landroid/webkit/ValueCallback;

    .line 1319
    :cond_26
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->customViewContainer:Landroid/widget/FrameLayout;

    if-eqz v0, :cond_3e

    iget-object v2, p0, Lcom/etherealnymph/guanlan/MainActivity;->root:Landroid/widget/FrameLayout;

    if-eqz v2, :cond_3e

    .line 1320
    invoke-virtual {v0}, Landroid/view/ViewGroup;->removeAllViews()V

    .line 1321
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->root:Landroid/widget/FrameLayout;

    iget-object v2, p0, Lcom/etherealnymph/guanlan/MainActivity;->customViewContainer:Landroid/widget/FrameLayout;

    invoke-virtual {v0, v2}, Landroid/view/ViewGroup;->removeView(Landroid/view/View;)V

    .line 1322
    iput-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->customViewContainer:Landroid/widget/FrameLayout;

    .line 1323
    iput-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->customView:Landroid/view/View;

    .line 1324
    iput-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->customViewCallback:Landroid/webkit/WebChromeClient$CustomViewCallback;

    .line 1326
    :cond_3e
    invoke-virtual {p0}, Landroid/app/Activity;->getWindow()Landroid/view/Window;

    move-result-object v0

    const/16 v2, 0x80

    invoke-virtual {v0, v2}, Landroid/view/Window;->clearFlags(I)V

    .line 1327
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    if-eqz v0, :cond_63

    .line 1328
    invoke-virtual {v0}, Landroid/webkit/WebView;->stopLoading()V

    .line 1329
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    invoke-virtual {v0}, Landroid/view/ViewGroup;->removeAllViews()V

    .line 1330
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->root:Landroid/widget/FrameLayout;

    if-eqz v0, :cond_5c

    .line 1331
    iget-object v2, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    invoke-virtual {v0, v2}, Landroid/view/ViewGroup;->removeView(Landroid/view/View;)V

    .line 1333
    :cond_5c
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    invoke-virtual {v0}, Landroid/webkit/WebView;->destroy()V

    .line 1334
    iput-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    .line 1336
    :cond_63
    invoke-super {p0}, Landroid/app/Activity;->onDestroy()V

    return-void
.end method

.method protected final onPause()V
    .registers 1

    .line 1257
    invoke-super {p0}, Landroid/app/Activity;->onPause()V

    .line 1258
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    if-eqz p0, :cond_a

    .line 1259
    invoke-virtual {p0}, Landroid/webkit/WebView;->onPause()V

    .line 1261
    :cond_a
    invoke-static {}, Landroid/webkit/CookieManager;->getInstance()Landroid/webkit/CookieManager;

    move-result-object p0

    invoke-virtual {p0}, Landroid/webkit/CookieManager;->flush()V

    return-void
.end method

.method protected final onResume()V
    .registers 1

    .line 1266
    invoke-super {p0}, Landroid/app/Activity;->onResume()V

    .line 1267
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    if-eqz p0, :cond_a

    .line 1268
    invoke-virtual {p0}, Landroid/webkit/WebView;->onResume()V

    :cond_a
    return-void
.end method

.method protected final onSaveInstanceState(Landroid/os/Bundle;)V
    .registers 4

    .line 1283
    invoke-super {p0, p1}, Landroid/app/Activity;->onSaveInstanceState(Landroid/os/Bundle;)V

    .line 1284
    iget-object v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->displayDialog:Landroid/app/AlertDialog;

    if-eqz v0, :cond_f

    invoke-virtual {v0}, Landroid/app/Dialog;->isShowing()Z

    move-result v0

    if-eqz v0, :cond_f

    const/4 v0, 0x1

    goto :goto_10

    :cond_f
    const/4 v0, 0x0

    :goto_10
    const-string v1, "display"

    invoke-virtual {p1, v1, v0}, Landroid/os/BaseBundle;->putBoolean(Ljava/lang/String;Z)V

    const-string v0, "last_url"

    .line 1285
    iget-object v1, p0, Lcom/etherealnymph/guanlan/MainActivity;->pendingUrl:Ljava/lang/String;

    invoke-virtual {p1, v0, v1}, Landroid/os/BaseBundle;->putString(Ljava/lang/String;Ljava/lang/String;)V

    .line 1286
    iget-boolean v0, p0, Lcom/etherealnymph/guanlan/MainActivity;->rendererGone:Z

    if-nez v0, :cond_30

    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity;->webView:Landroid/webkit/WebView;

    if-eqz p0, :cond_30

    .line 1288
    :try_start_24
    invoke-virtual {p0, p1}, Landroid/webkit/WebView;->saveState(Landroid/os/Bundle;)Landroid/webkit/WebBackForwardList;
    :try_end_27
    .catch Ljava/lang/Exception; {:try_start_24 .. :try_end_27} :catch_28

    goto :goto_30

    :catch_28
    move-exception p0

    const-string p1, "Guanlan"

    const-string v0, "Unable to save WebView state"

    .line 1290
    invoke-static {p1, v0, p0}, Landroid/util/Log;->w(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)I

    :cond_30
    :goto_30
    return-void
.end method

.class final Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient;
.super Landroid/webkit/WebChromeClient;
.source "SourceFile"


# static fields
.field public static final synthetic $r8$clinit:I


# instance fields
.field final synthetic this$0:Lcom/etherealnymph/guanlan/MainActivity;


# direct methods
.method constructor <init>(Lcom/etherealnymph/guanlan/MainActivity;)V
    .registers 2

    .line 1521
    iput-object p1, p0, Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient;->this$0:Lcom/etherealnymph/guanlan/MainActivity;

    invoke-direct {p0}, Landroid/webkit/WebChromeClient;-><init>()V

    return-void
.end method


# virtual methods
.method public final onGeolocationPermissionsShowPrompt(Ljava/lang/String;Landroid/webkit/GeolocationPermissions$Callback;)V
    .registers 3

    const/4 p0, 0x0

    .line 1659
    invoke-interface {p2, p1, p0, p0}, Landroid/webkit/GeolocationPermissions$Callback;->invoke(Ljava/lang/String;ZZ)V

    return-void
.end method

.method public final onHideCustomView()V
    .registers 2

    .line 1704
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient;->this$0:Lcom/etherealnymph/guanlan/MainActivity;

    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetcustomView(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/view/View;

    move-result-object v0

    if-nez v0, :cond_9

    return-void

    :cond_9
    const/4 v0, 0x0

    .line 1707
    invoke-static {p0, v0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fputcustomViewCallback(Lcom/etherealnymph/guanlan/MainActivity;Landroid/webkit/WebChromeClient$CustomViewCallback;)V

    .line 1708
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$mcleanupCustomView(Lcom/etherealnymph/guanlan/MainActivity;)V

    return-void
.end method

.method public final onJsAlert(Landroid/webkit/WebView;Ljava/lang/String;Ljava/lang/String;Landroid/webkit/JsResult;)Z
    .registers 5

    .line 1587
    new-instance p1, Landroid/app/AlertDialog$Builder;

    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient;->this$0:Lcom/etherealnymph/guanlan/MainActivity;

    const/high16 p2, 0x7f060000

    invoke-direct {p1, p0, p2}, Landroid/app/AlertDialog$Builder;-><init>(Landroid/content/Context;I)V

    const p0, 0x7f050004

    .line 1588
    invoke-virtual {p1, p0}, Landroid/app/AlertDialog$Builder;->setTitle(I)Landroid/app/AlertDialog$Builder;

    move-result-object p0

    .line 1589
    invoke-virtual {p0, p3}, Landroid/app/AlertDialog$Builder;->setMessage(Ljava/lang/CharSequence;)Landroid/app/AlertDialog$Builder;

    move-result-object p0

    new-instance p1, Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient$$ExternalSyntheticLambda0;

    const/4 p2, 0x2

    invoke-direct {p1, p4, p2}, Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient$$ExternalSyntheticLambda0;-><init>(Landroid/webkit/JsResult;I)V

    const p2, 0x104000a

    .line 1590
    invoke-virtual {p0, p2, p1}, Landroid/app/AlertDialog$Builder;->setPositiveButton(ILandroid/content/DialogInterface$OnClickListener;)Landroid/app/AlertDialog$Builder;

    move-result-object p0

    new-instance p1, Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient$$ExternalSyntheticLambda1;

    const/4 p2, 0x1

    invoke-direct {p1, p4, p2}, Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient$$ExternalSyntheticLambda1;-><init>(Landroid/webkit/JsResult;I)V

    .line 1592
    invoke-virtual {p0, p1}, Landroid/app/AlertDialog$Builder;->setOnCancelListener(Landroid/content/DialogInterface$OnCancelListener;)Landroid/app/AlertDialog$Builder;

    move-result-object p0

    .line 1593
    invoke-virtual {p0}, Landroid/app/AlertDialog$Builder;->show()Landroid/app/AlertDialog;

    return p2
.end method

.method public final onJsConfirm(Landroid/webkit/WebView;Ljava/lang/String;Ljava/lang/String;Landroid/webkit/JsResult;)Z
    .registers 6

    .line 1603
    new-instance p1, Landroid/app/AlertDialog$Builder;

    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient;->this$0:Lcom/etherealnymph/guanlan/MainActivity;

    const/high16 p2, 0x7f060000

    invoke-direct {p1, p0, p2}, Landroid/app/AlertDialog$Builder;-><init>(Landroid/content/Context;I)V

    const p0, 0x7f050004

    .line 1604
    invoke-virtual {p1, p0}, Landroid/app/AlertDialog$Builder;->setTitle(I)Landroid/app/AlertDialog$Builder;

    move-result-object p0

    .line 1605
    invoke-virtual {p0, p3}, Landroid/app/AlertDialog$Builder;->setMessage(Ljava/lang/CharSequence;)Landroid/app/AlertDialog$Builder;

    move-result-object p0

    new-instance p1, Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient$$ExternalSyntheticLambda0;

    const/4 p2, 0x0

    invoke-direct {p1, p4, p2}, Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient$$ExternalSyntheticLambda0;-><init>(Landroid/webkit/JsResult;I)V

    const p3, 0x104000a

    .line 1606
    invoke-virtual {p0, p3, p1}, Landroid/app/AlertDialog$Builder;->setPositiveButton(ILandroid/content/DialogInterface$OnClickListener;)Landroid/app/AlertDialog$Builder;

    move-result-object p0

    new-instance p1, Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient$$ExternalSyntheticLambda0;

    const/4 p3, 0x1

    invoke-direct {p1, p4, p3}, Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient$$ExternalSyntheticLambda0;-><init>(Landroid/webkit/JsResult;I)V

    const/high16 v0, 0x1040000

    .line 1608
    invoke-virtual {p0, v0, p1}, Landroid/app/AlertDialog$Builder;->setNegativeButton(ILandroid/content/DialogInterface$OnClickListener;)Landroid/app/AlertDialog$Builder;

    move-result-object p0

    new-instance p1, Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient$$ExternalSyntheticLambda1;

    invoke-direct {p1, p4, p2}, Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient$$ExternalSyntheticLambda1;-><init>(Landroid/webkit/JsResult;I)V

    .line 1610
    invoke-virtual {p0, p1}, Landroid/app/AlertDialog$Builder;->setOnCancelListener(Landroid/content/DialogInterface$OnCancelListener;)Landroid/app/AlertDialog$Builder;

    move-result-object p0

    .line 1611
    invoke-virtual {p0}, Landroid/app/AlertDialog$Builder;->show()Landroid/app/AlertDialog;

    return p3
.end method

.method public final onJsPrompt(Landroid/webkit/WebView;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Landroid/webkit/JsPromptResult;)Z
    .registers 10

    const/16 p1, 0x14

    .line 1622
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient;->this$0:Lcom/etherealnymph/guanlan/MainActivity;

    invoke-static {p0, p1}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$mdp(Lcom/etherealnymph/guanlan/MainActivity;I)I

    move-result p1

    .line 1623
    new-instance p2, Landroid/widget/FrameLayout;

    invoke-direct {p2, p0}, Landroid/widget/FrameLayout;-><init>(Landroid/content/Context;)V

    const/4 v0, 0x4

    .line 1624
    invoke-static {p0, v0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$mdp(Lcom/etherealnymph/guanlan/MainActivity;I)I

    move-result v1

    const/4 v2, 0x0

    invoke-virtual {p2, p1, v1, p1, v2}, Landroid/view/View;->setPadding(IIII)V

    .line 1625
    new-instance p1, Landroid/widget/EditText;

    invoke-direct {p1, p0}, Landroid/widget/EditText;-><init>(Landroid/content/Context;)V

    .line 1626
    invoke-virtual {p1, v2}, Landroid/widget/TextView;->setSingleLine(Z)V

    const/4 v1, 0x1

    .line 1627
    invoke-virtual {p1, v1}, Landroid/widget/TextView;->setMinLines(I)V

    .line 1628
    invoke-virtual {p1, v0}, Landroid/widget/TextView;->setMaxLines(I)V

    const v2, 0x7f05000a

    .line 1629
    invoke-virtual {p1, v2}, Landroid/widget/TextView;->setHint(I)V

    if-nez p4, :cond_2f

    const-string p4, ""

    .line 1630
    :cond_2f
    invoke-virtual {p1, p4}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 1631
    invoke-virtual {p1}, Landroid/widget/EditText;->getText()Landroid/text/Editable;

    move-result-object p4

    invoke-interface {p4}, Ljava/lang/CharSequence;->length()I

    move-result p4

    invoke-virtual {p1, p4}, Landroid/widget/EditText;->setSelection(I)V

    .line 1632
    new-instance p4, Landroid/widget/FrameLayout$LayoutParams;

    const/4 v2, -0x1

    const/4 v3, -0x2

    invoke-direct {p4, v2, v3}, Landroid/widget/FrameLayout$LayoutParams;-><init>(II)V

    invoke-virtual {p2, p1, p4}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 1636
    new-instance p4, Landroid/app/AlertDialog$Builder;

    const/high16 v2, 0x7f060000

    invoke-direct {p4, p0, v2}, Landroid/app/AlertDialog$Builder;-><init>(Landroid/content/Context;I)V

    const p0, 0x7f050004

    .line 1637
    invoke-virtual {p4, p0}, Landroid/app/AlertDialog$Builder;->setTitle(I)Landroid/app/AlertDialog$Builder;

    move-result-object p0

    .line 1638
    invoke-virtual {p0, p3}, Landroid/app/AlertDialog$Builder;->setMessage(Ljava/lang/CharSequence;)Landroid/app/AlertDialog$Builder;

    move-result-object p0

    .line 1639
    invoke-virtual {p0, p2}, Landroid/app/AlertDialog$Builder;->setView(Landroid/view/View;)Landroid/app/AlertDialog$Builder;

    move-result-object p0

    new-instance p2, Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient$$ExternalSyntheticLambda2;

    invoke-direct {p2, p5, p1}, Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient$$ExternalSyntheticLambda2;-><init>(Landroid/webkit/JsPromptResult;Landroid/widget/EditText;)V

    const p3, 0x104000a

    .line 1640
    invoke-virtual {p0, p3, p2}, Landroid/app/AlertDialog$Builder;->setPositiveButton(ILandroid/content/DialogInterface$OnClickListener;)Landroid/app/AlertDialog$Builder;

    move-result-object p0

    new-instance p2, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda18;

    const/4 p3, 0x2

    invoke-direct {p2, p5, p3}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda18;-><init>(Ljava/lang/Object;I)V

    const/high16 p3, 0x1040000

    .line 1642
    invoke-virtual {p0, p3, p2}, Landroid/app/AlertDialog$Builder;->setNegativeButton(ILandroid/content/DialogInterface$OnClickListener;)Landroid/app/AlertDialog$Builder;

    move-result-object p0

    new-instance p2, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda19;

    invoke-direct {p2, p5, v1}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda19;-><init>(Ljava/lang/Object;I)V

    .line 1644
    invoke-virtual {p0, p2}, Landroid/app/AlertDialog$Builder;->setOnCancelListener(Landroid/content/DialogInterface$OnCancelListener;)Landroid/app/AlertDialog$Builder;

    move-result-object p0

    .line 1645
    invoke-virtual {p0}, Landroid/app/AlertDialog$Builder;->create()Landroid/app/AlertDialog;

    move-result-object p0

    .line 1646
    invoke-virtual {p0}, Landroid/app/Dialog;->show()V

    .line 1647
    invoke-virtual {p1}, Landroid/view/View;->requestFocus()Z

    .line 1648
    invoke-virtual {p0}, Landroid/app/Dialog;->getWindow()Landroid/view/Window;

    move-result-object p1

    if-eqz p1, :cond_95

    .line 1649
    invoke-virtual {p0}, Landroid/app/Dialog;->getWindow()Landroid/view/Window;

    move-result-object p0

    invoke-virtual {p0, v0}, Landroid/view/Window;->setSoftInputMode(I)V

    :cond_95
    return v1
.end method

.method public final onPermissionRequest(Landroid/webkit/PermissionRequest;)V
    .registers 2

    if-eqz p1, :cond_5

    .line 1665
    invoke-virtual {p1}, Landroid/webkit/PermissionRequest;->deny()V

    :cond_5
    return-void
.end method

.method public final onProgressChanged(Landroid/webkit/WebView;I)V
    .registers 4

    .line 1525
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient;->this$0:Lcom/etherealnymph/guanlan/MainActivity;

    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetdestroyed(Lcom/etherealnymph/guanlan/MainActivity;)Z

    move-result p1

    if-eqz p1, :cond_9

    return-void

    .line 1528
    :cond_9
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetlastProgress(Lcom/etherealnymph/guanlan/MainActivity;)I

    move-result p1

    if-eq p1, p2, :cond_4a

    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgeterrorVisible(Lcom/etherealnymph/guanlan/MainActivity;)Z

    move-result p1

    if-eqz p1, :cond_16

    goto :goto_4a

    .line 1529
    :cond_16
    invoke-static {p0, p2}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fputlastProgress(Lcom/etherealnymph/guanlan/MainActivity;I)V

    .line 1530
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetpageProgress(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/widget/ProgressBar;

    move-result-object p1

    const/high16 v0, 0x3f800000    # 1.0f

    invoke-virtual {p1, v0}, Landroid/view/View;->setAlpha(F)V

    .line 1531
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetpageProgress(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/widget/ProgressBar;

    move-result-object p1

    const/4 v0, 0x0

    invoke-virtual {p1, p2, v0}, Landroid/widget/ProgressBar;->setProgress(IZ)V

    .line 1532
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetloadingOverlay(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/view/View;

    move-result-object p1

    invoke-virtual {p1}, Landroid/view/View;->getVisibility()I

    move-result p1

    if-nez p1, :cond_4a

    .line 1533
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetloadingPercent(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/widget/TextView;

    move-result-object p1

    invoke-static {p2}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object p2

    filled-new-array {p2}, [Ljava/lang/Object;

    move-result-object p2

    const v0, 0x7f050020

    invoke-virtual {p0, v0, p2}, Landroid/content/Context;->getString(I[Ljava/lang/Object;)Ljava/lang/String;

    move-result-object p0

    invoke-virtual {p1, p0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    :cond_4a
    :goto_4a
    return-void
.end method

.method public final onReceivedTitle(Landroid/webkit/WebView;Ljava/lang/String;)V
    .registers 3

    return-void
.end method

.method public final onShowCustomView(Landroid/view/View;Landroid/webkit/WebChromeClient$CustomViewCallback;)V
    .registers 5

    .line 1671
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient;->this$0:Lcom/etherealnymph/guanlan/MainActivity;

    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetcustomView(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/view/View;

    move-result-object v0

    if-eqz v0, :cond_e

    if-eqz p2, :cond_d

    .line 1673
    invoke-interface {p2}, Landroid/webkit/WebChromeClient$CustomViewCallback;->onCustomViewHidden()V

    :cond_d
    return-void

    .line 1677
    :cond_e
    invoke-virtual {p1}, Landroid/view/View;->getParent()Landroid/view/ViewParent;

    move-result-object v0

    instance-of v0, v0, Landroid/view/ViewGroup;

    if-eqz v0, :cond_1f

    .line 1678
    invoke-virtual {p1}, Landroid/view/View;->getParent()Landroid/view/ViewParent;

    move-result-object v0

    check-cast v0, Landroid/view/ViewGroup;

    invoke-virtual {v0, p1}, Landroid/view/ViewGroup;->removeView(Landroid/view/View;)V

    .line 1680
    :cond_1f
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetsearchVisible(Lcom/etherealnymph/guanlan/MainActivity;)Z

    move-result v0

    if-eqz v0, :cond_28

    .line 1681
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$mhideSearchBar(Lcom/etherealnymph/guanlan/MainActivity;)V

    .line 1683
    :cond_28
    invoke-static {p0, p1}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fputcustomView(Lcom/etherealnymph/guanlan/MainActivity;Landroid/view/View;)V

    .line 1684
    invoke-static {p0, p2}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fputcustomViewCallback(Lcom/etherealnymph/guanlan/MainActivity;Landroid/webkit/WebChromeClient$CustomViewCallback;)V

    .line 1685
    new-instance p2, Landroid/widget/FrameLayout;

    invoke-direct {p2, p0}, Landroid/widget/FrameLayout;-><init>(Landroid/content/Context;)V

    invoke-static {p0, p2}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fputcustomViewContainer(Lcom/etherealnymph/guanlan/MainActivity;Landroid/widget/FrameLayout;)V

    .line 1686
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetcustomViewContainer(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/widget/FrameLayout;

    move-result-object p2

    const/high16 v0, -0x1000000

    invoke-virtual {p2, v0}, Landroid/view/View;->setBackgroundColor(I)V

    .line 1687
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetcustomViewContainer(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/widget/FrameLayout;

    move-result-object p2

    new-instance v0, Landroid/widget/FrameLayout$LayoutParams;

    const/4 v1, -0x1

    invoke-direct {v0, v1, v1}, Landroid/widget/FrameLayout$LayoutParams;-><init>(II)V

    invoke-virtual {p2, p1, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 1690
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetroot(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/widget/FrameLayout;

    move-result-object p1

    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetcustomViewContainer(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/widget/FrameLayout;

    move-result-object p2

    new-instance v0, Landroid/widget/FrameLayout$LayoutParams;

    invoke-direct {v0, v1, v1}, Landroid/widget/FrameLayout$LayoutParams;-><init>(II)V

    invoke-virtual {p1, p2, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    .line 1694
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgettopBar(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/view/View;

    move-result-object p1

    const/16 p2, 0x8

    invoke-virtual {p1, p2}, Landroid/view/View;->setVisibility(I)V

    .line 1695
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetbottomBar(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/view/View;

    move-result-object p1

    invoke-virtual {p1, p2}, Landroid/view/View;->setVisibility(I)V

    .line 1696
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetloadingOverlay(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/view/View;

    move-result-object p1

    invoke-virtual {p1, p2}, Landroid/view/View;->setVisibility(I)V

    .line 1697
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$mhideErrorImmediately(Lcom/etherealnymph/guanlan/MainActivity;)V

    .line 1698
    invoke-virtual {p0}, Landroid/app/Activity;->getWindow()Landroid/view/Window;

    move-result-object p1

    const/16 p2, 0x80

    invoke-virtual {p1, p2}, Landroid/view/Window;->addFlags(I)V

    .line 1775
    sget p1, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 p2, 0x1e

    if-lt p1, p2, :cond_9a

    .line 1776
    invoke-virtual {p0}, Landroid/app/Activity;->getWindow()Landroid/view/Window;

    move-result-object p0

    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticApiModelOutline0;->m(Landroid/view/Window;)Landroid/view/WindowInsetsController;

    move-result-object p0

    if-eqz p0, :cond_a7

    .line 1778
    invoke-static {}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticApiModelOutline0;->m()I

    move-result p1

    invoke-static {p0, p1}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticApiModelOutline0;->m(Landroid/view/WindowInsetsController;I)V

    .line 1779
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticApiModelOutline0;->m(Landroid/view/WindowInsetsController;)V

    goto :goto_a7

    .line 1783
    :cond_9a
    invoke-virtual {p0}, Landroid/app/Activity;->getWindow()Landroid/view/Window;

    move-result-object p0

    invoke-virtual {p0}, Landroid/view/Window;->getDecorView()Landroid/view/View;

    move-result-object p0

    const/16 p1, 0x1706

    invoke-virtual {p0, p1}, Landroid/view/View;->setSystemUiVisibility(I)V

    :cond_a7
    :goto_a7
    return-void
.end method

.method public final onShowFileChooser(Landroid/webkit/WebView;Landroid/webkit/ValueCallback;Landroid/webkit/WebChromeClient$FileChooserParams;)Z
    .registers 6

    .line 1548
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient;->this$0:Lcom/etherealnymph/guanlan/MainActivity;

    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetfilePathCallback(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/webkit/ValueCallback;

    move-result-object p1

    const/4 v0, 0x0

    if-eqz p1, :cond_10

    .line 1549
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetfilePathCallback(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/webkit/ValueCallback;

    move-result-object p1

    invoke-interface {p1, v0}, Landroid/webkit/ValueCallback;->onReceiveValue(Ljava/lang/Object;)V

    .line 1551
    :cond_10
    invoke-static {p0, p2}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fputfilePathCallback(Lcom/etherealnymph/guanlan/MainActivity;Landroid/webkit/ValueCallback;)V

    const p1, 0x7f050037

    const/4 p2, 0x0

    .line 1555
    :try_start_17
    invoke-virtual {p3}, Landroid/webkit/WebChromeClient$FileChooserParams;->createIntent()Landroid/content/Intent;

    move-result-object v1
    :try_end_1b
    .catch Ljava/lang/Exception; {:try_start_17 .. :try_end_1b} :catch_53

    if-nez v1, :cond_28

    .line 1562
    invoke-static {p0, v0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fputfilePathCallback(Lcom/etherealnymph/guanlan/MainActivity;Landroid/webkit/ValueCallback;)V

    .line 1563
    invoke-virtual {p0, p1}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object p1

    invoke-static {p0, p1}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$mshowToast(Lcom/etherealnymph/guanlan/MainActivity;Ljava/lang/String;)V

    return p2

    .line 1566
    :cond_28
    invoke-virtual {p3}, Landroid/webkit/WebChromeClient$FileChooserParams;->getMode()I

    move-result p1

    const/4 p3, 0x1

    if-ne p1, p3, :cond_34

    const-string p1, "android.intent.extra.ALLOW_MULTIPLE"

    .line 1567
    invoke-virtual {v1, p1, p3}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Z)Landroid/content/Intent;

    :cond_34
    const p1, 0x7f050009

    .line 1571
    :try_start_37
    invoke-virtual {p0, p1}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object p1

    invoke-static {v1, p1}, Landroid/content/Intent;->createChooser(Landroid/content/Intent;Ljava/lang/CharSequence;)Landroid/content/Intent;

    move-result-object p1

    const/16 v1, 0x51a1

    .line 1570
    invoke-virtual {p0, p1, v1}, Landroid/app/Activity;->startActivityForResult(Landroid/content/Intent;I)V
    :try_end_44
    .catch Landroid/content/ActivityNotFoundException; {:try_start_37 .. :try_end_44} :catch_45

    return p3

    .line 1574
    :catch_45
    invoke-static {p0, v0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fputfilePathCallback(Lcom/etherealnymph/guanlan/MainActivity;Landroid/webkit/ValueCallback;)V

    const p1, 0x7f050029

    .line 1575
    invoke-virtual {p0, p1}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object p1

    invoke-static {p0, p1}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$mshowToast(Lcom/etherealnymph/guanlan/MainActivity;Ljava/lang/String;)V

    return p2

    .line 1557
    :catch_53
    invoke-static {p0, v0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fputfilePathCallback(Lcom/etherealnymph/guanlan/MainActivity;Landroid/webkit/ValueCallback;)V

    .line 1558
    invoke-virtual {p0, p1}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object p1

    invoke-static {p0, p1}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$mshowToast(Lcom/etherealnymph/guanlan/MainActivity;Ljava/lang/String;)V

    return p2
.end method

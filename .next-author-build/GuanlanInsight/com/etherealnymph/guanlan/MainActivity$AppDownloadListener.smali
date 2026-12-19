.class final Lcom/etherealnymph/guanlan/MainActivity$AppDownloadListener;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/webkit/DownloadListener;


# instance fields
.field final synthetic this$0:Lcom/etherealnymph/guanlan/MainActivity;


# direct methods
.method constructor <init>(Lcom/etherealnymph/guanlan/MainActivity;)V
    .registers 2

    .line 1712
    iput-object p1, p0, Lcom/etherealnymph/guanlan/MainActivity$AppDownloadListener;->this$0:Lcom/etherealnymph/guanlan/MainActivity;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final onDownloadStart(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;J)V
    .registers 9

    .line 1720
    invoke-static {p1}, Landroid/text/TextUtils;->isEmpty(Ljava/lang/CharSequence;)Z

    move-result p5

    if-eqz p5, :cond_7

    return-void

    :cond_7
    const-string p5, "blob:"

    .line 1723
    invoke-virtual {p1, p5}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result p5

    const p6, 0x7f05000e

    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity$AppDownloadListener;->this$0:Lcom/etherealnymph/guanlan/MainActivity;

    if-nez p5, :cond_d6

    const-string p5, "data:"

    invoke-virtual {p1, p5}, Ljava/lang/String;->startsWith(Ljava/lang/String;)Z

    move-result p5

    if-eqz p5, :cond_1e

    goto/16 :goto_d6

    .line 1727
    :cond_1e
    invoke-static {p1}, Landroid/net/Uri;->parse(Ljava/lang/String;)Landroid/net/Uri;

    move-result-object p5

    .line 1728
    invoke-virtual {p5}, Landroid/net/Uri;->getScheme()Ljava/lang/String;

    move-result-object v0

    const-string v1, "http"

    .line 1729
    invoke-virtual {v1, v0}, Ljava/lang/String;->equalsIgnoreCase(Ljava/lang/String;)Z

    move-result v1

    if-nez v1, :cond_3e

    const-string v1, "https"

    invoke-virtual {v1, v0}, Ljava/lang/String;->equalsIgnoreCase(Ljava/lang/String;)Z

    move-result v0

    if-nez v0, :cond_3e

    .line 1730
    invoke-virtual {p0, p6}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object p1

    invoke-static {p0, p1}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$mshowToast(Lcom/etherealnymph/guanlan/MainActivity;Ljava/lang/String;)V

    return-void

    :cond_3e
    const p6, 0x7f05000c

    .line 1734
    :try_start_41
    invoke-static {p1, p3, p4}, Landroid/webkit/URLUtil;->guessFileName(Ljava/lang/String;Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object p3

    .line 1735
    invoke-static {p3}, Landroid/text/TextUtils;->isEmpty(Ljava/lang/CharSequence;)Z

    move-result v0

    if-eqz v0, :cond_4d

    const-string p3, "guanlan-download"

    .line 1738
    :cond_4d
    new-instance v0, Landroid/app/DownloadManager$Request;

    invoke-direct {v0, p5}, Landroid/app/DownloadManager$Request;-><init>(Landroid/net/Uri;)V

    .line 1739
    invoke-virtual {v0, p4}, Landroid/app/DownloadManager$Request;->setMimeType(Ljava/lang/String;)Landroid/app/DownloadManager$Request;

    .line 1740
    invoke-static {}, Landroid/webkit/CookieManager;->getInstance()Landroid/webkit/CookieManager;

    move-result-object p4

    invoke-virtual {p4, p1}, Landroid/webkit/CookieManager;->getCookie(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    .line 1741
    invoke-static {p1}, Landroid/text/TextUtils;->isEmpty(Ljava/lang/CharSequence;)Z

    move-result p4

    if-nez p4, :cond_68

    const-string p4, "Cookie"

    .line 1742
    invoke-virtual {v0, p4, p1}, Landroid/app/DownloadManager$Request;->addRequestHeader(Ljava/lang/String;Ljava/lang/String;)Landroid/app/DownloadManager$Request;

    .line 1744
    :cond_68
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetwebView(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/webkit/WebView;

    move-result-object p1

    if-nez p1, :cond_6f

    goto :goto_7b

    .line 1746
    :cond_6f
    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetwebView(Lcom/etherealnymph/guanlan/MainActivity;)Landroid/webkit/WebView;

    move-result-object p1

    invoke-virtual {p1}, Landroid/webkit/WebView;->getSettings()Landroid/webkit/WebSettings;

    move-result-object p1

    invoke-virtual {p1}, Landroid/webkit/WebSettings;->getUserAgentString()Ljava/lang/String;

    move-result-object p2

    .line 1747
    :goto_7b
    invoke-static {p2}, Landroid/text/TextUtils;->isEmpty(Ljava/lang/CharSequence;)Z

    move-result p1

    if-nez p1, :cond_86

    const-string p1, "User-Agent"

    .line 1748
    invoke-virtual {v0, p1, p2}, Landroid/app/DownloadManager$Request;->addRequestHeader(Ljava/lang/String;Ljava/lang/String;)Landroid/app/DownloadManager$Request;

    .line 1750
    :cond_86
    invoke-virtual {v0, p3}, Landroid/app/DownloadManager$Request;->setTitle(Ljava/lang/CharSequence;)Landroid/app/DownloadManager$Request;

    const p1, 0x7f050004

    .line 1751
    invoke-virtual {p0, p1}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object p1

    invoke-virtual {v0, p1}, Landroid/app/DownloadManager$Request;->setDescription(Ljava/lang/CharSequence;)Landroid/app/DownloadManager$Request;

    const/4 p1, 0x1

    .line 1752
    invoke-virtual {v0, p1}, Landroid/app/DownloadManager$Request;->setAllowedOverMetered(Z)Landroid/app/DownloadManager$Request;

    .line 1753
    invoke-virtual {v0, p1}, Landroid/app/DownloadManager$Request;->setAllowedOverRoaming(Z)Landroid/app/DownloadManager$Request;

    .line 1754
    invoke-virtual {v0, p1}, Landroid/app/DownloadManager$Request;->setNotificationVisibility(I)Landroid/app/DownloadManager$Request;

    .line 1756
    sget-object p1, Landroid/os/Environment;->DIRECTORY_DOWNLOADS:Ljava/lang/String;

    invoke-virtual {v0, p1, p3}, Landroid/app/DownloadManager$Request;->setDestinationInExternalPublicDir(Ljava/lang/String;Ljava/lang/String;)Landroid/app/DownloadManager$Request;

    const-string p1, "download"

    .line 1760
    invoke-virtual {p0, p1}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object p1

    check-cast p1, Landroid/app/DownloadManager;

    if-nez p1, :cond_b4

    .line 1762
    invoke-virtual {p0, p6}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object p1

    invoke-static {p0, p1}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$mshowToast(Lcom/etherealnymph/guanlan/MainActivity;Ljava/lang/String;)V

    return-void

    .line 1765
    :cond_b4
    invoke-virtual {p1, v0}, Landroid/app/DownloadManager;->enqueue(Landroid/app/DownloadManager$Request;)J

    .line 1766
    filled-new-array {p3}, [Ljava/lang/Object;

    move-result-object p1

    const p2, 0x7f05000d

    invoke-virtual {p0, p2, p1}, Landroid/content/Context;->getString(I[Ljava/lang/Object;)Ljava/lang/String;

    move-result-object p1

    invoke-static {p0, p1}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$mshowToast(Lcom/etherealnymph/guanlan/MainActivity;Ljava/lang/String;)V
    :try_end_c5
    .catch Ljava/lang/Exception; {:try_start_41 .. :try_end_c5} :catch_c6

    goto :goto_d5

    :catch_c6
    move-exception p1

    const-string p2, "Guanlan"

    const-string p3, "Download failed"

    .line 1768
    invoke-static {p2, p3, p1}, Landroid/util/Log;->w(Ljava/lang/String;Ljava/lang/String;Ljava/lang/Throwable;)I

    .line 1769
    invoke-virtual {p0, p6}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object p1

    invoke-static {p0, p1}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$mshowToast(Lcom/etherealnymph/guanlan/MainActivity;Ljava/lang/String;)V

    :goto_d5
    return-void

    .line 1724
    :cond_d6
    :goto_d6
    invoke-virtual {p0, p6}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object p1

    invoke-static {p0, p1}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$mshowToast(Lcom/etherealnymph/guanlan/MainActivity;Ljava/lang/String;)V

    return-void
.end method

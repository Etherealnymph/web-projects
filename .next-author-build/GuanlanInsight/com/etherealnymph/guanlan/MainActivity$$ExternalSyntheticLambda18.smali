.class public final synthetic Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda18;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/content/DialogInterface$OnClickListener;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Ljava/lang/Object;


# direct methods
.method public synthetic constructor <init>(Ljava/lang/Object;I)V
    .registers 3

    .line 0
    iput p2, p0, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda18;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda18;->f$0:Ljava/lang/Object;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/content/DialogInterface;I)V
    .registers 4

    iget p1, p0, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda18;->$r8$classId:I

    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda18;->f$0:Ljava/lang/Object;

    packed-switch p1, :pswitch_data_38

    goto :goto_2f

    :pswitch_8
    check-cast p0, Lcom/etherealnymph/guanlan/MainActivity;

    sget p1, Lcom/etherealnymph/guanlan/MainActivity;->$r8$clinit:I

    .line 269
    invoke-virtual {p0}, Landroid/app/Activity;->finish()V

    return-void

    .line 0
    :pswitch_10
    check-cast p0, Lcom/etherealnymph/guanlan/MainActivity;

    sget p1, Lcom/etherealnymph/guanlan/MainActivity;->$r8$clinit:I

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 72
    :try_start_17
    new-instance p1, Ljava/io/File;

    invoke-virtual {p0}, Landroid/content/Context;->getFilesDir()Ljava/io/File;

    move-result-object p2

    const-string v0, "last-crash.txt"

    invoke-direct {p1, p2, v0}, Ljava/io/File;-><init>(Ljava/io/File;Ljava/lang/String;)V

    .line 73
    invoke-virtual {p1}, Ljava/io/File;->exists()Z

    move-result p2

    if-eqz p2, :cond_2b

    .line 75
    invoke-virtual {p1}, Ljava/io/File;->delete()Z
    :try_end_2b
    .catchall {:try_start_17 .. :try_end_2b} :catchall_2b

    .line 267
    :catchall_2b
    :cond_2b
    invoke-virtual {p0}, Landroid/app/Activity;->recreate()V

    return-void

    .line 0
    :goto_2f
    check-cast p0, Landroid/webkit/JsPromptResult;

    sget p1, Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient;->$r8$clinit:I

    .line 1643
    invoke-virtual {p0}, Landroid/webkit/JsResult;->cancel()V

    return-void

    nop

    :pswitch_data_38
    .packed-switch 0x0
        :pswitch_10
        :pswitch_8
    .end packed-switch
.end method

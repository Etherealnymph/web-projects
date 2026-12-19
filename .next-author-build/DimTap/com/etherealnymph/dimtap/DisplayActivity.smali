.class public Lcom/etherealnymph/dimtap/DisplayActivity;
.super Landroid/app/Activity;
.source "SourceFile"


# annotations
.annotation system Ldalvik/annotation/MemberClasses;
    value = {
        Lcom/etherealnymph/dimtap/DisplayActivity$Failure;
    }
.end annotation


# static fields
.field public static final synthetic $r8$clinit:I


# instance fields
.field private dialog:Landroid/app/AlertDialog;


# direct methods
.method public constructor <init>()V
    .registers 1

    .line 9
    invoke-direct {p0}, Landroid/app/Activity;-><init>()V

    return-void
.end method


# virtual methods
.method protected final attachBaseContext(Landroid/content/Context;)V
    .registers 2

    .line 14
    invoke-super {p0, p1}, Landroid/app/Activity;->attachBaseContext(Landroid/content/Context;)V

    .line 15
    invoke-static {p0}, Lcom/etherealnymph/dimtap/DisplayOptions;->apply(Landroid/app/Activity;)V

    return-void
.end method

.method protected final onCreate(Landroid/os/Bundle;)V
    .registers 3

    .line 20
    invoke-super {p0, p1}, Landroid/app/Activity;->onCreate(Landroid/os/Bundle;)V

    .line 21
    invoke-virtual {p0, p1}, Lcom/etherealnymph/dimtap/DisplayActivity;->open(Landroid/os/Bundle;)Landroid/app/AlertDialog;

    move-result-object p1

    iput-object p1, p0, Lcom/etherealnymph/dimtap/DisplayActivity;->dialog:Landroid/app/AlertDialog;

    .line 22
    new-instance v0, Lcom/etherealnymph/dimtap/DisplayActivity$$ExternalSyntheticLambda0;

    invoke-direct {v0, p0}, Lcom/etherealnymph/dimtap/DisplayActivity$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/dimtap/DisplayActivity;)V

    invoke-virtual {p1, v0}, Landroid/app/Dialog;->setOnDismissListener(Landroid/content/DialogInterface$OnDismissListener;)V

    return-void
.end method

.method protected final onDestroy()V
    .registers 3

    .line 31
    iget-object v0, p0, Lcom/etherealnymph/dimtap/DisplayActivity;->dialog:Landroid/app/AlertDialog;

    if-eqz v0, :cond_d

    const/4 v1, 0x0

    .line 32
    invoke-virtual {v0, v1}, Landroid/app/Dialog;->setOnDismissListener(Landroid/content/DialogInterface$OnDismissListener;)V

    .line 33
    iget-object v0, p0, Lcom/etherealnymph/dimtap/DisplayActivity;->dialog:Landroid/app/AlertDialog;

    invoke-virtual {v0}, Landroid/app/Dialog;->dismiss()V

    .line 35
    :cond_d
    invoke-super {p0}, Landroid/app/Activity;->onDestroy()V

    return-void
.end method

.method open(Landroid/os/Bundle;)Landroid/app/AlertDialog;
    .registers 2

    .line 26
    invoke-static {p0}, Lcom/etherealnymph/dimtap/DisplayOptions;->show(Landroid/app/Activity;)Landroid/app/AlertDialog;

    move-result-object p0

    return-object p0
.end method

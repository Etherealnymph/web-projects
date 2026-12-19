.class public final Lcom/etherealnymph/dimtap/DisplayActivity$Failure;
.super Lcom/etherealnymph/dimtap/DisplayActivity;
.source "SourceFile"


# annotations
.annotation system Ldalvik/annotation/EnclosingClass;
    value = Lcom/etherealnymph/dimtap/DisplayActivity;
.end annotation

.annotation system Ldalvik/annotation/InnerClass;
    accessFlags = 0x19
    name = "Failure"
.end annotation


# instance fields
.field private detail:Ljava/lang/String;

.field private expanded:Z


# direct methods
.method public static synthetic $r8$lambda$ypJ8C8E8LSJ9nW5fX_mwALYg2qc(Lcom/etherealnymph/dimtap/DisplayActivity$Failure;Landroid/app/AlertDialog;Landroid/view/View;)V
    .registers 4

    const/4 v0, 0x1

    .line 63
    iput-boolean v0, p0, Lcom/etherealnymph/dimtap/DisplayActivity$Failure;->expanded:Z

    const/16 v0, 0x8

    .line 64
    invoke-virtual {p2, v0}, Landroid/view/View;->setVisibility(I)V

    .line 65
    iget-object p0, p0, Lcom/etherealnymph/dimtap/DisplayActivity$Failure;->detail:Ljava/lang/String;

    invoke-virtual {p1, p0}, Landroid/app/AlertDialog;->setMessage(Ljava/lang/CharSequence;)V

    return-void
.end method

.method public constructor <init>()V
    .registers 1

    .line 39
    invoke-direct {p0}, Lcom/etherealnymph/dimtap/DisplayActivity;-><init>()V

    return-void
.end method


# virtual methods
.method protected final onSaveInstanceState(Landroid/os/Bundle;)V
    .registers 4

    const-string v0, "detail"

    .line 73
    iget-object v1, p0, Lcom/etherealnymph/dimtap/DisplayActivity$Failure;->detail:Ljava/lang/String;

    invoke-virtual {p1, v0, v1}, Landroid/os/BaseBundle;->putString(Ljava/lang/String;Ljava/lang/String;)V

    const-string v0, "expanded"

    .line 74
    iget-boolean v1, p0, Lcom/etherealnymph/dimtap/DisplayActivity$Failure;->expanded:Z

    invoke-virtual {p1, v0, v1}, Landroid/os/BaseBundle;->putBoolean(Ljava/lang/String;Z)V

    .line 75
    invoke-super {p0, p1}, Landroid/app/Activity;->onSaveInstanceState(Landroid/os/Bundle;)V

    return-void
.end method

.method final open(Landroid/os/Bundle;)Landroid/app/AlertDialog;
    .registers 5

    .line 45
    invoke-virtual {p0}, Landroid/app/Activity;->getIntent()Landroid/content/Intent;

    move-result-object v0

    const-string v1, "reason"

    invoke-virtual {v0, v1}, Landroid/content/Intent;->hasExtra(Ljava/lang/String;)Z

    move-result v0

    xor-int/lit8 v0, v0, 0x1

    if-eqz p1, :cond_21

    const-string v1, "detail"

    const-string v2, ""

    .line 47
    invoke-virtual {p1, v1, v2}, Landroid/os/BaseBundle;->getString(Ljava/lang/String;Ljava/lang/String;)Ljava/lang/String;

    move-result-object v1

    iput-object v1, p0, Lcom/etherealnymph/dimtap/DisplayActivity$Failure;->detail:Ljava/lang/String;

    const-string v1, "expanded"

    .line 48
    invoke-virtual {p1, v1}, Landroid/os/BaseBundle;->getBoolean(Ljava/lang/String;)Z

    move-result p1

    iput-boolean p1, p0, Lcom/etherealnymph/dimtap/DisplayActivity$Failure;->expanded:Z

    goto :goto_38

    :cond_21
    if-eqz v0, :cond_2e

    .line 50
    invoke-virtual {p0}, Landroid/app/Activity;->getApplication()Landroid/app/Application;

    move-result-object p1

    check-cast p1, Lcom/etherealnymph/dimtap/DimApp;

    invoke-virtual {p1}, Lcom/etherealnymph/dimtap/DimApp;->readReport()Ljava/lang/String;

    move-result-object p1

    goto :goto_36

    .line 51
    :cond_2e
    invoke-virtual {p0}, Landroid/app/Activity;->getIntent()Landroid/content/Intent;

    move-result-object p1

    invoke-virtual {p1, v1}, Landroid/content/Intent;->getStringExtra(Ljava/lang/String;)Ljava/lang/String;

    move-result-object p1

    :goto_36
    iput-object p1, p0, Lcom/etherealnymph/dimtap/DisplayActivity$Failure;->detail:Ljava/lang/String;

    .line 53
    :goto_38
    new-instance p1, Landroid/app/AlertDialog$Builder;

    const/high16 v1, 0x7f050000

    invoke-direct {p1, p0, v1}, Landroid/app/AlertDialog$Builder;-><init>(Landroid/content/Context;I)V

    const v1, 0x7f030001

    .line 54
    invoke-virtual {p1, v1}, Landroid/app/AlertDialog$Builder;->setIcon(I)Landroid/app/AlertDialog$Builder;

    move-result-object v1

    if-eqz v0, :cond_4c

    const v0, 0x7f040004

    goto :goto_4f

    :cond_4c
    const v0, 0x7f040010

    .line 55
    :goto_4f
    invoke-virtual {v1, v0}, Landroid/app/AlertDialog$Builder;->setTitle(I)Landroid/app/AlertDialog$Builder;

    move-result-object v0

    .line 56
    iget-boolean v1, p0, Lcom/etherealnymph/dimtap/DisplayActivity$Failure;->expanded:Z

    if-eqz v1, :cond_5a

    iget-object v1, p0, Lcom/etherealnymph/dimtap/DisplayActivity$Failure;->detail:Ljava/lang/String;

    goto :goto_61

    :cond_5a
    const v1, 0x7f04000f

    invoke-virtual {p0, v1}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object v1

    :goto_61
    invoke-virtual {v0, v1}, Landroid/app/AlertDialog$Builder;->setMessage(Ljava/lang/CharSequence;)Landroid/app/AlertDialog$Builder;

    move-result-object v0

    const v1, 0x7f040006

    const/4 v2, 0x0

    .line 57
    invoke-virtual {v0, v1, v2}, Landroid/app/AlertDialog$Builder;->setPositiveButton(ILandroid/content/DialogInterface$OnClickListener;)Landroid/app/AlertDialog$Builder;

    .line 58
    iget-object v0, p0, Lcom/etherealnymph/dimtap/DisplayActivity$Failure;->detail:Ljava/lang/String;

    if-eqz v0, :cond_80

    invoke-virtual {v0}, Ljava/lang/String;->isEmpty()Z

    move-result v0

    if-nez v0, :cond_80

    iget-boolean v0, p0, Lcom/etherealnymph/dimtap/DisplayActivity$Failure;->expanded:Z

    if-nez v0, :cond_80

    const v0, 0x7f040007

    .line 59
    invoke-virtual {p1, v0, v2}, Landroid/app/AlertDialog$Builder;->setNeutralButton(ILandroid/content/DialogInterface$OnClickListener;)Landroid/app/AlertDialog$Builder;

    .line 61
    :cond_80
    invoke-virtual {p1}, Landroid/app/AlertDialog$Builder;->show()Landroid/app/AlertDialog;

    move-result-object p1

    const/4 v0, -0x3

    .line 62
    invoke-virtual {p1, v0}, Landroid/app/AlertDialog;->getButton(I)Landroid/widget/Button;

    move-result-object v0

    new-instance v1, Lcom/etherealnymph/dimtap/DisplayActivity$Failure$$ExternalSyntheticLambda0;

    invoke-direct {v1, p0, p1}, Lcom/etherealnymph/dimtap/DisplayActivity$Failure$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/dimtap/DisplayActivity$Failure;Landroid/app/AlertDialog;)V

    invoke-virtual {v0, v1}, Landroid/view/View;->setOnClickListener(Landroid/view/View$OnClickListener;)V

    .line 67
    invoke-static {p0, p1}, Lcom/etherealnymph/dimtap/DisplayOptions;->size(Landroid/app/Activity;Landroid/app/AlertDialog;)V

    return-object p1
.end method

.class public Lcom/etherealnymph/dimtap/LockActivity;
.super Landroid/app/Activity;
.source "SourceFile"


# instance fields
.field private admin:Landroid/content/ComponentName;

.field private awaitingGrant:Z

.field private dpm:Landroid/app/admin/DevicePolicyManager;

.field private retry:Landroid/os/Handler;


# direct methods
.method public static synthetic $r8$lambda$V7ov04UO8paEgRHda9jJASBV92w(Lcom/etherealnymph/dimtap/LockActivity;)V
    .registers 2

    const/4 v0, 0x0

    .line 74
    invoke-direct {p0, v0}, Lcom/etherealnymph/dimtap/LockActivity;->confirmGrant(Z)V

    return-void
.end method

.method public constructor <init>()V
    .registers 1

    .line 20
    invoke-direct {p0}, Landroid/app/Activity;-><init>()V

    return-void
.end method

.method private confirmGrant(Z)V
    .registers 5

    .line 68
    invoke-virtual {p0}, Landroid/app/Activity;->isFinishing()Z

    move-result v0

    if-nez v0, :cond_4b

    invoke-virtual {p0}, Landroid/app/Activity;->isDestroyed()Z

    move-result v0

    if-eqz v0, :cond_d

    goto :goto_4b

    .line 105
    :cond_d
    :try_start_d
    iget-object v0, p0, Lcom/etherealnymph/dimtap/LockActivity;->dpm:Landroid/app/admin/DevicePolicyManager;

    const/4 v1, 0x0

    if-eqz v0, :cond_1c

    iget-object v2, p0, Lcom/etherealnymph/dimtap/LockActivity;->admin:Landroid/content/ComponentName;

    invoke-virtual {v0, v2}, Landroid/app/admin/DevicePolicyManager;->isAdminActive(Landroid/content/ComponentName;)Z

    move-result v0

    if-eqz v0, :cond_1c

    const/4 v0, 0x1

    goto :goto_1d

    :cond_1c
    move v0, v1

    :goto_1d
    if-eqz v0, :cond_2b

    .line 110
    iget-object p1, p0, Lcom/etherealnymph/dimtap/LockActivity;->dpm:Landroid/app/admin/DevicePolicyManager;

    invoke-virtual {p1}, Landroid/app/admin/DevicePolicyManager;->lockNow()V

    .line 111
    invoke-virtual {p0}, Landroid/app/Activity;->finishAndRemoveTask()V

    .line 112
    invoke-virtual {p0, v1, v1}, Landroid/app/Activity;->overridePendingTransition(II)V

    goto :goto_4b

    :cond_2b
    if-eqz p1, :cond_43

    .line 73
    new-instance p1, Landroid/os/Handler;

    invoke-static {}, Landroid/os/Looper;->getMainLooper()Landroid/os/Looper;

    move-result-object v0

    invoke-direct {p1, v0}, Landroid/os/Handler;-><init>(Landroid/os/Looper;)V

    iput-object p1, p0, Lcom/etherealnymph/dimtap/LockActivity;->retry:Landroid/os/Handler;

    .line 74
    new-instance v0, Lcom/etherealnymph/dimtap/LockActivity$$ExternalSyntheticLambda0;

    invoke-direct {v0, p0}, Lcom/etherealnymph/dimtap/LockActivity$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/dimtap/LockActivity;)V

    const-wide/16 v1, 0xfa

    invoke-virtual {p1, v0, v1, v2}, Landroid/os/Handler;->postDelayed(Ljava/lang/Runnable;J)Z

    goto :goto_4b

    .line 76
    :cond_43
    invoke-virtual {p0}, Landroid/app/Activity;->finish()V
    :try_end_46
    .catch Ljava/lang/RuntimeException; {:try_start_d .. :try_end_46} :catch_47

    goto :goto_4b

    :catch_47
    move-exception p1

    .line 79
    invoke-direct {p0, p1}, Lcom/etherealnymph/dimtap/LockActivity;->showError(Ljava/lang/RuntimeException;)V

    :cond_4b
    :goto_4b
    return-void
.end method

.method private run()V
    .registers 5

    .line 91
    :try_start_0
    iget-object v0, p0, Lcom/etherealnymph/dimtap/LockActivity;->dpm:Landroid/app/admin/DevicePolicyManager;

    if-nez v0, :cond_14

    .line 92
    new-instance v0, Ljava/lang/UnsupportedOperationException;

    const v1, 0x7f040012

    invoke-virtual {p0, v1}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object v1

    invoke-direct {v0, v1}, Ljava/lang/UnsupportedOperationException;-><init>(Ljava/lang/String;)V

    invoke-direct {p0, v0}, Lcom/etherealnymph/dimtap/LockActivity;->showError(Ljava/lang/RuntimeException;)V

    goto :goto_55

    :cond_14
    const/4 v1, 0x1

    const/4 v2, 0x0

    if-eqz v0, :cond_22

    .line 105
    iget-object v3, p0, Lcom/etherealnymph/dimtap/LockActivity;->admin:Landroid/content/ComponentName;

    invoke-virtual {v0, v3}, Landroid/app/admin/DevicePolicyManager;->isAdminActive(Landroid/content/ComponentName;)Z

    move-result v0

    if-eqz v0, :cond_22

    move v0, v1

    goto :goto_23

    :cond_22
    move v0, v2

    :goto_23
    if-eqz v0, :cond_31

    .line 110
    iget-object v0, p0, Lcom/etherealnymph/dimtap/LockActivity;->dpm:Landroid/app/admin/DevicePolicyManager;

    invoke-virtual {v0}, Landroid/app/admin/DevicePolicyManager;->lockNow()V

    .line 111
    invoke-virtual {p0}, Landroid/app/Activity;->finishAndRemoveTask()V

    .line 112
    invoke-virtual {p0, v2, v2}, Landroid/app/Activity;->overridePendingTransition(II)V

    goto :goto_55

    .line 96
    :cond_31
    iput-boolean v1, p0, Lcom/etherealnymph/dimtap/LockActivity;->awaitingGrant:Z

    .line 116
    new-instance v0, Landroid/content/Intent;

    const-string v2, "android.app.action.ADD_DEVICE_ADMIN"

    invoke-direct {v0, v2}, Landroid/content/Intent;-><init>(Ljava/lang/String;)V

    const-string v2, "android.app.extra.DEVICE_ADMIN"

    .line 117
    iget-object v3, p0, Lcom/etherealnymph/dimtap/LockActivity;->admin:Landroid/content/ComponentName;

    invoke-virtual {v0, v2, v3}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Landroid/os/Parcelable;)Landroid/content/Intent;

    const v2, 0x7f040001

    .line 119
    invoke-virtual {p0, v2}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object v2

    const-string v3, "android.app.extra.ADD_EXPLANATION"

    .line 118
    invoke-virtual {v0, v3, v2}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 120
    invoke-virtual {p0, v0, v1}, Landroid/app/Activity;->startActivityForResult(Landroid/content/Intent;I)V
    :try_end_50
    .catch Ljava/lang/RuntimeException; {:try_start_0 .. :try_end_50} :catch_51

    goto :goto_55

    :catch_51
    move-exception v0

    .line 100
    invoke-direct {p0, v0}, Lcom/etherealnymph/dimtap/LockActivity;->showError(Ljava/lang/RuntimeException;)V

    :goto_55
    return-void
.end method

.method private showError(Ljava/lang/RuntimeException;)V
    .registers 4

    .line 125
    new-instance v0, Landroid/content/Intent;

    const-class v1, Lcom/etherealnymph/dimtap/DisplayActivity$Failure;

    invoke-direct {v0, p0, v1}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    if-eqz p1, :cond_12

    const-string v1, "reason"

    .line 126
    invoke-virtual {p1}, Ljava/lang/Object;->toString()Ljava/lang/String;

    move-result-object p1

    invoke-virtual {v0, v1, p1}, Landroid/content/Intent;->putExtra(Ljava/lang/String;Ljava/lang/String;)Landroid/content/Intent;

    .line 127
    :cond_12
    invoke-virtual {p0, v0}, Landroid/content/Context;->startActivity(Landroid/content/Intent;)V

    .line 128
    invoke-virtual {p0}, Landroid/app/Activity;->finish()V

    return-void
.end method


# virtual methods
.method protected final onActivityResult(IILandroid/content/Intent;)V
    .registers 4

    .line 56
    invoke-super {p0, p1, p2, p3}, Landroid/app/Activity;->onActivityResult(IILandroid/content/Intent;)V

    const/4 p3, 0x1

    if-eq p1, p3, :cond_7

    return-void

    :cond_7
    const/4 p1, 0x0

    .line 58
    iput-boolean p1, p0, Lcom/etherealnymph/dimtap/LockActivity;->awaitingGrant:Z

    const/4 p1, -0x1

    if-eq p2, p1, :cond_11

    .line 60
    invoke-virtual {p0}, Landroid/app/Activity;->finish()V

    return-void

    .line 63
    :cond_11
    invoke-direct {p0, p3}, Lcom/etherealnymph/dimtap/LockActivity;->confirmGrant(Z)V

    return-void
.end method

.method protected final onCreate(Landroid/os/Bundle;)V
    .registers 4

    .line 31
    invoke-super {p0, p1}, Landroid/app/Activity;->onCreate(Landroid/os/Bundle;)V

    .line 32
    invoke-virtual {p0}, Landroid/app/Activity;->getApplication()Landroid/app/Application;

    move-result-object v0

    check-cast v0, Lcom/etherealnymph/dimtap/DimApp;

    invoke-virtual {v0}, Lcom/etherealnymph/dimtap/DimApp;->hasCrashReport()Z

    move-result v0

    if-eqz v0, :cond_14

    const/4 p1, 0x0

    .line 33
    invoke-direct {p0, p1}, Lcom/etherealnymph/dimtap/LockActivity;->showError(Ljava/lang/RuntimeException;)V

    return-void

    .line 36
    :cond_14
    new-instance v0, Landroid/content/ComponentName;

    const-class v1, Lcom/etherealnymph/dimtap/AdminReceiver;

    invoke-direct {v0, p0, v1}, Landroid/content/ComponentName;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    iput-object v0, p0, Lcom/etherealnymph/dimtap/LockActivity;->admin:Landroid/content/ComponentName;

    .line 37
    const-class v0, Landroid/app/admin/DevicePolicyManager;

    invoke-virtual {p0, v0}, Landroid/content/Context;->getSystemService(Ljava/lang/Class;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/app/admin/DevicePolicyManager;

    iput-object v0, p0, Lcom/etherealnymph/dimtap/LockActivity;->dpm:Landroid/app/admin/DevicePolicyManager;

    if-eqz p1, :cond_33

    const-string v0, "awaitingGrant"

    .line 38
    invoke-virtual {p1, v0}, Landroid/os/BaseBundle;->getBoolean(Ljava/lang/String;)Z

    move-result p1

    if-eqz p1, :cond_33

    const/4 p1, 0x1

    goto :goto_34

    :cond_33
    const/4 p1, 0x0

    :goto_34
    iput-boolean p1, p0, Lcom/etherealnymph/dimtap/LockActivity;->awaitingGrant:Z

    if-nez p1, :cond_3b

    .line 39
    invoke-direct {p0}, Lcom/etherealnymph/dimtap/LockActivity;->run()V

    :cond_3b
    return-void
.end method

.method protected final onDestroy()V
    .registers 3

    .line 85
    iget-object v0, p0, Lcom/etherealnymph/dimtap/LockActivity;->retry:Landroid/os/Handler;

    if-eqz v0, :cond_8

    const/4 v1, 0x0

    invoke-virtual {v0, v1}, Landroid/os/Handler;->removeCallbacksAndMessages(Ljava/lang/Object;)V

    .line 86
    :cond_8
    invoke-super {p0}, Landroid/app/Activity;->onDestroy()V

    return-void
.end method

.method protected final onNewIntent(Landroid/content/Intent;)V
    .registers 2

    .line 50
    invoke-super {p0, p1}, Landroid/app/Activity;->onNewIntent(Landroid/content/Intent;)V

    .line 51
    iget-boolean p1, p0, Lcom/etherealnymph/dimtap/LockActivity;->awaitingGrant:Z

    if-nez p1, :cond_14

    iget-object p1, p0, Lcom/etherealnymph/dimtap/LockActivity;->retry:Landroid/os/Handler;

    if-nez p1, :cond_14

    invoke-virtual {p0}, Landroid/app/Activity;->isFinishing()Z

    move-result p1

    if-nez p1, :cond_14

    invoke-direct {p0}, Lcom/etherealnymph/dimtap/LockActivity;->run()V

    :cond_14
    return-void
.end method

.method protected final onSaveInstanceState(Landroid/os/Bundle;)V
    .registers 4

    const-string v0, "awaitingGrant"

    .line 44
    iget-boolean v1, p0, Lcom/etherealnymph/dimtap/LockActivity;->awaitingGrant:Z

    invoke-virtual {p1, v0, v1}, Landroid/os/BaseBundle;->putBoolean(Ljava/lang/String;Z)V

    .line 45
    invoke-super {p0, p1}, Landroid/app/Activity;->onSaveInstanceState(Landroid/os/Bundle;)V

    return-void
.end method

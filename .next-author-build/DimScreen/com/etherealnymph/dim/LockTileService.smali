.class public Lcom/etherealnymph/dim/LockTileService;
.super Landroid/service/quicksettings/TileService;
.source "SourceFile"


# direct methods
.method public static synthetic $r8$lambda$_gRvLcPWedSByNzzTkJOdErdls0(Lcom/etherealnymph/dim/LockTileService;)V
    .registers 1

    invoke-direct {p0}, Lcom/etherealnymph/dim/LockTileService;->attemptLock()V

    return-void
.end method

.method public constructor <init>()V
    .registers 1

    .line 10
    invoke-direct {p0}, Landroid/service/quicksettings/TileService;-><init>()V

    return-void
.end method

.method private attemptLock()V
    .registers 4

    .line 36
    invoke-static {p0}, Lcom/etherealnymph/dim/Prefs;->lock(Landroid/content/Context;)I

    move-result v0

    const/4 v1, 0x1

    if-ne v0, v1, :cond_8

    return-void

    .line 44
    :cond_8
    new-instance v0, Landroid/content/Intent;

    const-class v1, Lcom/etherealnymph/dim/MainActivity;

    invoke-direct {v0, p0, v1}, Landroid/content/Intent;-><init>(Landroid/content/Context;Ljava/lang/Class;)V

    const/high16 v1, 0x14000000

    .line 45
    invoke-virtual {v0, v1}, Landroid/content/Intent;->addFlags(I)Landroid/content/Intent;

    move-result-object v0

    .line 47
    :try_start_15
    sget v1, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v2, 0x22

    if-lt v1, v2, :cond_26

    const/4 v1, 0x0

    const/high16 v2, 0xc000000

    .line 48
    invoke-static {p0, v1, v0, v2}, Landroid/app/PendingIntent;->getActivity(Landroid/content/Context;ILandroid/content/Intent;I)Landroid/app/PendingIntent;

    move-result-object v1

    .line 51
    invoke-static {p0, v1}, Lcom/etherealnymph/dim/LockTileService$$ExternalSyntheticApiModelOutline0;->m(Lcom/etherealnymph/dim/LockTileService;Landroid/app/PendingIntent;)V

    goto :goto_2d

    .line 53
    :cond_26
    invoke-virtual {p0, v0}, Landroid/service/quicksettings/TileService;->startActivityAndCollapse(Landroid/content/Intent;)V
    :try_end_29
    .catchall {:try_start_15 .. :try_end_29} :catchall_2a

    goto :goto_2d

    .line 57
    :catchall_2a
    :try_start_2a
    invoke-virtual {p0, v0}, Landroid/content/Context;->startActivity(Landroid/content/Intent;)V
    :try_end_2d
    .catchall {:try_start_2a .. :try_end_2d} :catchall_2d

    :catchall_2d
    :goto_2d
    return-void
.end method

.method private syncTile()V
    .registers 4

    .line 65
    invoke-virtual {p0}, Landroid/service/quicksettings/TileService;->getQsTile()Landroid/service/quicksettings/Tile;

    move-result-object v0

    if-nez v0, :cond_7

    return-void

    .line 69
    :cond_7
    invoke-static {p0}, Lcom/etherealnymph/dim/Prefs;->effective(Landroid/content/Context;)I

    move-result v1

    const/4 v2, 0x1

    if-eq v1, v2, :cond_10

    move v1, v2

    goto :goto_11

    :cond_10
    const/4 v1, 0x0

    :goto_11
    if-eqz v1, :cond_14

    const/4 v2, 0x2

    .line 70
    :cond_14
    invoke-virtual {v0, v2}, Landroid/service/quicksettings/Tile;->setState(I)V

    const v1, 0x7f07004c

    .line 71
    invoke-virtual {p0, v1}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object v1

    invoke-virtual {v0, v1}, Landroid/service/quicksettings/Tile;->setLabel(Ljava/lang/CharSequence;)V

    const v1, 0x7f07004b

    .line 72
    invoke-virtual {p0, v1}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object p0

    invoke-virtual {v0, p0}, Landroid/service/quicksettings/Tile;->setContentDescription(Ljava/lang/CharSequence;)V

    .line 74
    :try_start_2b
    invoke-virtual {v0}, Landroid/service/quicksettings/Tile;->updateTile()V
    :try_end_2e
    .catchall {:try_start_2b .. :try_end_2e} :catchall_2e

    :catchall_2e
    return-void
.end method


# virtual methods
.method public final onClick()V
    .registers 3

    .line 26
    invoke-super {p0}, Landroid/service/quicksettings/TileService;->onClick()V

    .line 27
    invoke-virtual {p0}, Landroid/service/quicksettings/TileService;->isLocked()Z

    move-result v0

    if-eqz v0, :cond_13

    .line 29
    new-instance v0, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda4;

    const/4 v1, 0x5

    invoke-direct {v0, p0, v1}, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda4;-><init>(Landroid/content/ContextWrapper;I)V

    invoke-virtual {p0, v0}, Landroid/service/quicksettings/TileService;->unlockAndRun(Ljava/lang/Runnable;)V

    goto :goto_16

    .line 31
    :cond_13
    invoke-direct {p0}, Lcom/etherealnymph/dim/LockTileService;->attemptLock()V

    :goto_16
    return-void
.end method

.method public final onStartListening()V
    .registers 1

    .line 14
    invoke-super {p0}, Landroid/service/quicksettings/TileService;->onStartListening()V

    .line 15
    invoke-direct {p0}, Lcom/etherealnymph/dim/LockTileService;->syncTile()V

    return-void
.end method

.method public final onTileAdded()V
    .registers 1

    .line 20
    invoke-super {p0}, Landroid/service/quicksettings/TileService;->onTileAdded()V

    .line 21
    invoke-direct {p0}, Lcom/etherealnymph/dim/LockTileService;->syncTile()V

    return-void
.end method

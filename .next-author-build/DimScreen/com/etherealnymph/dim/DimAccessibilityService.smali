.class public Lcom/etherealnymph/dim/DimAccessibilityService;
.super Landroid/accessibilityservice/AccessibilityService;
.source "SourceFile"


# static fields
.field private static volatile instance:Lcom/etherealnymph/dim/DimAccessibilityService;


# instance fields
.field private ball:Lcom/etherealnymph/dim/FloatingBallView;

.field private ballParams:Landroid/view/WindowManager$LayoutParams;

.field private bounds:[I

.field private screenReceiver:Landroid/content/BroadcastReceiver;

.field private windowManager:Landroid/view/WindowManager;


# direct methods
.method static bridge synthetic -$$Nest$fgetball(Lcom/etherealnymph/dim/DimAccessibilityService;)Lcom/etherealnymph/dim/FloatingBallView;
    .registers 1

    iget-object p0, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->ball:Lcom/etherealnymph/dim/FloatingBallView;

    return-object p0
.end method

.method static bridge synthetic -$$Nest$fgetballParams(Lcom/etherealnymph/dim/DimAccessibilityService;)Landroid/view/WindowManager$LayoutParams;
    .registers 1

    iget-object p0, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->ballParams:Landroid/view/WindowManager$LayoutParams;

    return-object p0
.end method

.method static bridge synthetic -$$Nest$mmoveBall(Lcom/etherealnymph/dim/DimAccessibilityService;II)V
    .registers 3

    invoke-direct {p0, p1, p2}, Lcom/etherealnymph/dim/DimAccessibilityService;->moveBall(II)V

    return-void
.end method

.method public constructor <init>()V
    .registers 1

    .line 28
    invoke-direct {p0}, Landroid/accessibilityservice/AccessibilityService;-><init>()V

    return-void
.end method

.method private moveBall(II)V
    .registers 7

    .line 177
    iget-object v0, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->ball:Lcom/etherealnymph/dim/FloatingBallView;

    if-eqz v0, :cond_52

    iget-object v0, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->ballParams:Landroid/view/WindowManager$LayoutParams;

    if-eqz v0, :cond_52

    iget-object v1, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->windowManager:Landroid/view/WindowManager;

    if-nez v1, :cond_d

    goto :goto_52

    .line 180
    :cond_d
    iget-object v1, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->bounds:[I

    const/4 v2, 0x0

    .line 181
    aget v3, v1, v2

    iget v0, v0, Landroid/view/WindowManager$LayoutParams;->width:I

    sub-int/2addr v3, v0

    invoke-static {v2, v3}, Ljava/lang/Math;->max(II)I

    move-result v0

    .line 268
    invoke-static {p1, v0}, Ljava/lang/Math;->min(II)I

    move-result p1

    invoke-static {v2, p1}, Ljava/lang/Math;->max(II)I

    move-result p1

    const/4 v0, 0x1

    .line 182
    aget v0, v1, v0

    iget-object v1, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->ballParams:Landroid/view/WindowManager$LayoutParams;

    iget v1, v1, Landroid/view/WindowManager$LayoutParams;->height:I

    sub-int/2addr v0, v1

    invoke-static {v2, v0}, Ljava/lang/Math;->max(II)I

    move-result v0

    .line 268
    invoke-static {p2, v0}, Ljava/lang/Math;->min(II)I

    move-result p2

    invoke-static {v2, p2}, Ljava/lang/Math;->max(II)I

    move-result p2

    .line 183
    iget-object v0, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->ballParams:Landroid/view/WindowManager$LayoutParams;

    iget v1, v0, Landroid/view/WindowManager$LayoutParams;->x:I

    if-ne v1, p1, :cond_40

    iget v1, v0, Landroid/view/WindowManager$LayoutParams;->y:I

    if-ne v1, p2, :cond_40

    return-void

    .line 184
    :cond_40
    iput p1, v0, Landroid/view/WindowManager$LayoutParams;->x:I

    .line 185
    iput p2, v0, Landroid/view/WindowManager$LayoutParams;->y:I

    .line 186
    iget-object v0, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->ball:Lcom/etherealnymph/dim/FloatingBallView;

    invoke-virtual {v0, p1, p2}, Lcom/etherealnymph/dim/FloatingBallView;->setPosition(II)V

    .line 188
    :try_start_49
    iget-object p1, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->windowManager:Landroid/view/WindowManager;

    iget-object p2, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->ball:Lcom/etherealnymph/dim/FloatingBallView;

    iget-object p0, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->ballParams:Landroid/view/WindowManager$LayoutParams;

    invoke-interface {p1, p2, p0}, Landroid/view/ViewManager;->updateViewLayout(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V
    :try_end_52
    .catchall {:try_start_49 .. :try_end_52} :catchall_52

    :catchall_52
    :cond_52
    :goto_52
    return-void
.end method

.method public static peek()Lcom/etherealnymph/dim/DimAccessibilityService;
    .registers 1

    .line 39
    sget-object v0, Lcom/etherealnymph/dim/DimAccessibilityService;->instance:Lcom/etherealnymph/dim/DimAccessibilityService;

    return-object v0
.end method

.method private usableSize()[I
    .registers 5

    .line 195
    iget-object v0, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->windowManager:Landroid/view/WindowManager;

    if-nez v0, :cond_d

    const/16 p0, 0x438

    const/16 v0, 0x780

    .line 196
    filled-new-array {p0, v0}, [I

    move-result-object p0

    return-object p0

    .line 198
    :cond_d
    sget v1, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v2, 0x1e

    const/4 v3, 0x1

    if-lt v1, v2, :cond_4e

    .line 199
    invoke-static {v0}, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticApiModelOutline0;->m(Landroid/view/WindowManager;)Landroid/view/WindowMetrics;

    move-result-object p0

    .line 200
    invoke-static {p0}, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticApiModelOutline0;->m(Landroid/view/WindowMetrics;)Landroid/graphics/Rect;

    move-result-object v0

    .line 201
    invoke-static {p0}, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticApiModelOutline0;->m(Landroid/view/WindowMetrics;)Landroid/view/WindowInsets;

    move-result-object p0

    .line 202
    invoke-static {}, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticApiModelOutline0;->m()I

    move-result v1

    invoke-static {}, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticApiModelOutline0;->m$1()I

    move-result v2

    or-int/2addr v1, v2

    .line 201
    invoke-static {p0, v1}, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticApiModelOutline0;->m(Landroid/view/WindowInsets;I)Landroid/graphics/Insets;

    move-result-object p0

    .line 204
    invoke-virtual {v0}, Landroid/graphics/Rect;->width()I

    move-result v1

    iget v2, p0, Landroid/graphics/Insets;->left:I

    sub-int/2addr v1, v2

    iget v2, p0, Landroid/graphics/Insets;->right:I

    sub-int/2addr v1, v2

    invoke-static {v3, v1}, Ljava/lang/Math;->max(II)I

    move-result v1

    .line 205
    invoke-virtual {v0}, Landroid/graphics/Rect;->height()I

    move-result v0

    iget v2, p0, Landroid/graphics/Insets;->top:I

    sub-int/2addr v0, v2

    iget p0, p0, Landroid/graphics/Insets;->bottom:I

    sub-int/2addr v0, p0

    invoke-static {v3, v0}, Ljava/lang/Math;->max(II)I

    move-result p0

    filled-new-array {v1, p0}, [I

    move-result-object p0

    return-object p0

    .line 207
    :cond_4e
    new-instance v0, Landroid/graphics/Point;

    invoke-direct {v0}, Landroid/graphics/Point;-><init>()V

    .line 208
    iget-object p0, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->windowManager:Landroid/view/WindowManager;

    invoke-interface {p0}, Landroid/view/WindowManager;->getDefaultDisplay()Landroid/view/Display;

    move-result-object p0

    invoke-virtual {p0, v0}, Landroid/view/Display;->getSize(Landroid/graphics/Point;)V

    .line 209
    iget p0, v0, Landroid/graphics/Point;->x:I

    invoke-static {v3, p0}, Ljava/lang/Math;->max(II)I

    move-result p0

    iget v0, v0, Landroid/graphics/Point;->y:I

    invoke-static {v3, v0}, Ljava/lang/Math;->max(II)I

    move-result v0

    filled-new-array {p0, v0}, [I

    move-result-object p0

    return-object p0
.end method


# virtual methods
.method public final onAccessibilityEvent(Landroid/view/accessibility/AccessibilityEvent;)V
    .registers 2

    return-void
.end method

.method public final onConfigurationChanged(Landroid/content/res/Configuration;)V
    .registers 3

    .line 75
    invoke-super {p0, p1}, Landroid/app/Service;->onConfigurationChanged(Landroid/content/res/Configuration;)V

    .line 76
    iget-object p1, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->ball:Lcom/etherealnymph/dim/FloatingBallView;

    if-eqz p1, :cond_1a

    iget-object p1, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->ballParams:Landroid/view/WindowManager$LayoutParams;

    if-eqz p1, :cond_1a

    .line 77
    invoke-direct {p0}, Lcom/etherealnymph/dim/DimAccessibilityService;->usableSize()[I

    move-result-object p1

    iput-object p1, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->bounds:[I

    .line 78
    iget-object p1, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->ballParams:Landroid/view/WindowManager$LayoutParams;

    iget v0, p1, Landroid/view/WindowManager$LayoutParams;->x:I

    iget p1, p1, Landroid/view/WindowManager$LayoutParams;->y:I

    invoke-direct {p0, v0, p1}, Lcom/etherealnymph/dim/DimAccessibilityService;->moveBall(II)V

    :cond_1a
    return-void
.end method

.method public final onDestroy()V
    .registers 4

    .line 256
    iget-object v0, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->screenReceiver:Landroid/content/BroadcastReceiver;

    const/4 v1, 0x0

    if-nez v0, :cond_6

    goto :goto_b

    .line 260
    :cond_6
    :try_start_6
    invoke-virtual {p0, v0}, Landroid/content/Context;->unregisterReceiver(Landroid/content/BroadcastReceiver;)V
    :try_end_9
    .catchall {:try_start_6 .. :try_end_9} :catchall_9

    .line 264
    :catchall_9
    iput-object v1, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->screenReceiver:Landroid/content/BroadcastReceiver;

    .line 165
    :goto_b
    iget-object v0, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->ball:Lcom/etherealnymph/dim/FloatingBallView;

    if-eqz v0, :cond_16

    iget-object v2, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->windowManager:Landroid/view/WindowManager;

    if-eqz v2, :cond_16

    .line 167
    :try_start_13
    invoke-interface {v2, v0}, Landroid/view/ViewManager;->removeView(Landroid/view/View;)V
    :try_end_16
    .catchall {:try_start_13 .. :try_end_16} :catchall_16

    .line 172
    :catchall_16
    :cond_16
    iput-object v1, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->ball:Lcom/etherealnymph/dim/FloatingBallView;

    .line 173
    iput-object v1, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->ballParams:Landroid/view/WindowManager$LayoutParams;

    .line 101
    sget-object v0, Lcom/etherealnymph/dim/DimAccessibilityService;->instance:Lcom/etherealnymph/dim/DimAccessibilityService;

    if-ne v0, p0, :cond_20

    .line 102
    sput-object v1, Lcom/etherealnymph/dim/DimAccessibilityService;->instance:Lcom/etherealnymph/dim/DimAccessibilityService;

    .line 95
    :cond_20
    invoke-super {p0}, Landroid/app/Service;->onDestroy()V

    return-void
.end method

.method public final onInterrupt()V
    .registers 1

    return-void
.end method

.method protected final onServiceConnected()V
    .registers 4

    .line 44
    invoke-super {p0}, Landroid/accessibilityservice/AccessibilityService;->onServiceConnected()V

    .line 45
    sput-object p0, Lcom/etherealnymph/dim/DimAccessibilityService;->instance:Lcom/etherealnymph/dim/DimAccessibilityService;

    const-string v0, "window"

    .line 46
    invoke-virtual {p0, v0}, Landroid/content/Context;->getSystemService(Ljava/lang/String;)Ljava/lang/Object;

    move-result-object v0

    check-cast v0, Landroid/view/WindowManager;

    iput-object v0, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->windowManager:Landroid/view/WindowManager;

    .line 213
    iget-object v0, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->screenReceiver:Landroid/content/BroadcastReceiver;

    if-eqz v0, :cond_14

    goto :goto_45

    .line 216
    :cond_14
    new-instance v0, Lcom/etherealnymph/dim/DimAccessibilityService$2;

    invoke-direct {v0, p0}, Lcom/etherealnymph/dim/DimAccessibilityService$2;-><init>(Lcom/etherealnymph/dim/DimAccessibilityService;)V

    iput-object v0, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->screenReceiver:Landroid/content/BroadcastReceiver;

    .line 240
    new-instance v0, Landroid/content/IntentFilter;

    invoke-direct {v0}, Landroid/content/IntentFilter;-><init>()V

    const-string v1, "android.intent.action.SCREEN_OFF"

    .line 241
    invoke-virtual {v0, v1}, Landroid/content/IntentFilter;->addAction(Ljava/lang/String;)V

    const-string v1, "android.intent.action.SCREEN_ON"

    .line 242
    invoke-virtual {v0, v1}, Landroid/content/IntentFilter;->addAction(Ljava/lang/String;)V

    const-string v1, "android.intent.action.USER_PRESENT"

    .line 243
    invoke-virtual {v0, v1}, Landroid/content/IntentFilter;->addAction(Ljava/lang/String;)V

    .line 245
    :try_start_2f
    sget v1, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v2, 0x21

    if-lt v1, v2, :cond_3c

    .line 246
    iget-object v1, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->screenReceiver:Landroid/content/BroadcastReceiver;

    const/4 v2, 0x4

    invoke-virtual {p0, v1, v0, v2}, Landroid/content/Context;->registerReceiver(Landroid/content/BroadcastReceiver;Landroid/content/IntentFilter;I)Landroid/content/Intent;

    goto :goto_45

    .line 248
    :cond_3c
    iget-object v1, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->screenReceiver:Landroid/content/BroadcastReceiver;

    invoke-virtual {p0, v1, v0}, Landroid/content/Context;->registerReceiver(Landroid/content/BroadcastReceiver;Landroid/content/IntentFilter;)Landroid/content/Intent;
    :try_end_41
    .catchall {:try_start_2f .. :try_end_41} :catchall_42

    goto :goto_45

    :catchall_42
    const/4 v0, 0x0

    .line 251
    iput-object v0, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->screenReceiver:Landroid/content/BroadcastReceiver;

    .line 48
    :goto_45
    invoke-virtual {p0}, Lcom/etherealnymph/dim/DimAccessibilityService;->syncBall()V

    return-void
.end method

.method public final onUnbind(Landroid/content/Intent;)Z
    .registers 5

    .line 256
    iget-object v0, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->screenReceiver:Landroid/content/BroadcastReceiver;

    const/4 v1, 0x0

    if-nez v0, :cond_6

    goto :goto_b

    .line 260
    :cond_6
    :try_start_6
    invoke-virtual {p0, v0}, Landroid/content/Context;->unregisterReceiver(Landroid/content/BroadcastReceiver;)V
    :try_end_9
    .catchall {:try_start_6 .. :try_end_9} :catchall_9

    .line 264
    :catchall_9
    iput-object v1, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->screenReceiver:Landroid/content/BroadcastReceiver;

    .line 165
    :goto_b
    iget-object v0, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->ball:Lcom/etherealnymph/dim/FloatingBallView;

    if-eqz v0, :cond_16

    iget-object v2, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->windowManager:Landroid/view/WindowManager;

    if-eqz v2, :cond_16

    .line 167
    :try_start_13
    invoke-interface {v2, v0}, Landroid/view/ViewManager;->removeView(Landroid/view/View;)V
    :try_end_16
    .catchall {:try_start_13 .. :try_end_16} :catchall_16

    .line 172
    :catchall_16
    :cond_16
    iput-object v1, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->ball:Lcom/etherealnymph/dim/FloatingBallView;

    .line 173
    iput-object v1, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->ballParams:Landroid/view/WindowManager$LayoutParams;

    .line 101
    sget-object v0, Lcom/etherealnymph/dim/DimAccessibilityService;->instance:Lcom/etherealnymph/dim/DimAccessibilityService;

    if-ne v0, p0, :cond_20

    .line 102
    sput-object v1, Lcom/etherealnymph/dim/DimAccessibilityService;->instance:Lcom/etherealnymph/dim/DimAccessibilityService;

    .line 89
    :cond_20
    invoke-super {p0, p1}, Landroid/app/Service;->onUnbind(Landroid/content/Intent;)Z

    move-result p0

    return p0
.end method

.method public final syncBall()V
    .registers 11

    .line 61
    invoke-static {p0}, Lcom/etherealnymph/dim/Prefs;->floating(Landroid/content/Context;)Z

    move-result v0

    const/4 v1, 0x0

    if-eqz v0, :cond_99

    .line 107
    iget-object v0, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->ball:Lcom/etherealnymph/dim/FloatingBallView;

    if-nez v0, :cond_a8

    iget-object v0, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->windowManager:Landroid/view/WindowManager;

    if-nez v0, :cond_11

    goto/16 :goto_a8

    .line 110
    :cond_11
    invoke-direct {p0}, Lcom/etherealnymph/dim/DimAccessibilityService;->usableSize()[I

    move-result-object v0

    iput-object v0, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->bounds:[I

    const/high16 v2, 0x42780000    # 62.0f

    .line 111
    invoke-static {p0, v2}, Lcom/etherealnymph/dim/Prefs;->dp(Landroid/content/Context;F)I

    move-result v5

    .line 114
    invoke-static {p0}, Lcom/etherealnymph/dim/Prefs;->hasBallPosition(Landroid/content/Context;)Z

    move-result v2

    const/4 v3, 0x0

    const/4 v4, 0x1

    if-eqz v2, :cond_2e

    .line 115
    invoke-static {p0}, Lcom/etherealnymph/dim/Prefs;->ballX(Landroid/content/Context;)I

    move-result v2

    .line 116
    invoke-static {p0}, Lcom/etherealnymph/dim/Prefs;->ballY(Landroid/content/Context;)I

    move-result v6

    goto :goto_43

    .line 118
    :cond_2e
    aget v2, v0, v3

    sub-int/2addr v2, v5

    const/high16 v6, 0x40800000    # 4.0f

    invoke-static {p0, v6}, Lcom/etherealnymph/dim/Prefs;->dp(Landroid/content/Context;F)I

    move-result v6

    sub-int/2addr v2, v6

    .line 119
    aget v6, v0, v4

    int-to-float v6, v6

    const v7, 0x3f147ae1    # 0.58f

    mul-float/2addr v6, v7

    invoke-static {v6}, Ljava/lang/Math;->round(F)I

    move-result v6

    .line 121
    :goto_43
    aget v7, v0, v3

    sub-int/2addr v7, v5

    invoke-static {v3, v7}, Ljava/lang/Math;->max(II)I

    move-result v7

    .line 268
    invoke-static {v2, v7}, Ljava/lang/Math;->min(II)I

    move-result v2

    invoke-static {v3, v2}, Ljava/lang/Math;->max(II)I

    move-result v2

    .line 122
    aget v0, v0, v4

    sub-int/2addr v0, v5

    invoke-static {v3, v0}, Ljava/lang/Math;->max(II)I

    move-result v0

    .line 268
    invoke-static {v6, v0}, Ljava/lang/Math;->min(II)I

    move-result v0

    invoke-static {v3, v0}, Ljava/lang/Math;->max(II)I

    move-result v0

    .line 124
    new-instance v3, Lcom/etherealnymph/dim/FloatingBallView;

    invoke-direct {v3, p0}, Lcom/etherealnymph/dim/FloatingBallView;-><init>(Landroid/content/Context;)V

    iput-object v3, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->ball:Lcom/etherealnymph/dim/FloatingBallView;

    .line 125
    invoke-virtual {v3, v2, v0}, Lcom/etherealnymph/dim/FloatingBallView;->setPosition(II)V

    .line 126
    iget-object v3, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->ball:Lcom/etherealnymph/dim/FloatingBallView;

    new-instance v4, Lcom/etherealnymph/dim/DimAccessibilityService$1;

    invoke-direct {v4, p0}, Lcom/etherealnymph/dim/DimAccessibilityService$1;-><init>(Lcom/etherealnymph/dim/DimAccessibilityService;)V

    invoke-virtual {v3, v4}, Lcom/etherealnymph/dim/FloatingBallView;->setListener(Lcom/etherealnymph/dim/DimAccessibilityService$1;)V

    .line 146
    new-instance v9, Landroid/view/WindowManager$LayoutParams;

    const/16 v6, 0x7f0

    const/16 v7, 0x28

    const/4 v8, -0x3

    move-object v3, v9

    move v4, v5

    invoke-direct/range {v3 .. v8}, Landroid/view/WindowManager$LayoutParams;-><init>(IIIII)V

    iput-object v9, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->ballParams:Landroid/view/WindowManager$LayoutParams;

    const v3, 0x800033

    .line 153
    iput v3, v9, Landroid/view/WindowManager$LayoutParams;->gravity:I

    .line 154
    iput v2, v9, Landroid/view/WindowManager$LayoutParams;->x:I

    .line 155
    iput v0, v9, Landroid/view/WindowManager$LayoutParams;->y:I

    .line 157
    :try_start_8c
    iget-object v0, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->windowManager:Landroid/view/WindowManager;

    iget-object v2, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->ball:Lcom/etherealnymph/dim/FloatingBallView;

    invoke-interface {v0, v2, v9}, Landroid/view/ViewManager;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V
    :try_end_93
    .catchall {:try_start_8c .. :try_end_93} :catchall_94

    goto :goto_a8

    .line 159
    :catchall_94
    iput-object v1, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->ball:Lcom/etherealnymph/dim/FloatingBallView;

    .line 160
    iput-object v1, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->ballParams:Landroid/view/WindowManager$LayoutParams;

    goto :goto_a8

    .line 165
    :cond_99
    iget-object v0, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->ball:Lcom/etherealnymph/dim/FloatingBallView;

    if-eqz v0, :cond_a4

    iget-object v2, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->windowManager:Landroid/view/WindowManager;

    if-eqz v2, :cond_a4

    .line 167
    :try_start_a1
    invoke-interface {v2, v0}, Landroid/view/ViewManager;->removeView(Landroid/view/View;)V
    :try_end_a4
    .catchall {:try_start_a1 .. :try_end_a4} :catchall_a4

    .line 172
    :catchall_a4
    :cond_a4
    iput-object v1, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->ball:Lcom/etherealnymph/dim/FloatingBallView;

    .line 173
    iput-object v1, p0, Lcom/etherealnymph/dim/DimAccessibilityService;->ballParams:Landroid/view/WindowManager$LayoutParams;

    :cond_a8
    :goto_a8
    return-void
.end method

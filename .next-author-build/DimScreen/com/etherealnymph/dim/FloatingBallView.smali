.class final Lcom/etherealnymph/dim/FloatingBallView;
.super Landroid/view/View;
.source "SourceFile"


# instance fields
.field private final discPaint:Landroid/graphics/Paint;

.field private downRawX:F

.field private downRawY:F

.field private dragging:Z

.field private final glyphPaint:Landroid/graphics/Paint;

.field private final glyphRect:Landroid/graphics/RectF;

.field private final haloPaint:Landroid/graphics/Paint;

.field private listener:Lcom/etherealnymph/dim/DimAccessibilityService$1;

.field private positionX:I

.field private positionY:I

.field private final ringPaint:Landroid/graphics/Paint;

.field private startX:I

.field private startY:I

.field private final touchSlop:I


# direct methods
.method constructor <init>(Landroid/content/Context;)V
    .registers 7

    .line 46
    invoke-direct {p0, p1}, Landroid/view/View;-><init>(Landroid/content/Context;)V

    .line 29
    new-instance v0, Landroid/graphics/Paint;

    const/4 v1, 0x1

    invoke-direct {v0, v1}, Landroid/graphics/Paint;-><init>(I)V

    iput-object v0, p0, Lcom/etherealnymph/dim/FloatingBallView;->haloPaint:Landroid/graphics/Paint;

    .line 30
    new-instance v0, Landroid/graphics/Paint;

    invoke-direct {v0, v1}, Landroid/graphics/Paint;-><init>(I)V

    iput-object v0, p0, Lcom/etherealnymph/dim/FloatingBallView;->discPaint:Landroid/graphics/Paint;

    .line 31
    new-instance v2, Landroid/graphics/Paint;

    invoke-direct {v2, v1}, Landroid/graphics/Paint;-><init>(I)V

    iput-object v2, p0, Lcom/etherealnymph/dim/FloatingBallView;->ringPaint:Landroid/graphics/Paint;

    .line 32
    new-instance v3, Landroid/graphics/Paint;

    invoke-direct {v3, v1}, Landroid/graphics/Paint;-><init>(I)V

    iput-object v3, p0, Lcom/etherealnymph/dim/FloatingBallView;->glyphPaint:Landroid/graphics/Paint;

    .line 33
    new-instance v4, Landroid/graphics/RectF;

    invoke-direct {v4}, Landroid/graphics/RectF;-><init>()V

    iput-object v4, p0, Lcom/etherealnymph/dim/FloatingBallView;->glyphRect:Landroid/graphics/RectF;

    .line 47
    invoke-static {p1}, Landroid/view/ViewConfiguration;->get(Landroid/content/Context;)Landroid/view/ViewConfiguration;

    move-result-object v4

    invoke-virtual {v4}, Landroid/view/ViewConfiguration;->getScaledTouchSlop()I

    move-result v4

    iput v4, p0, Lcom/etherealnymph/dim/FloatingBallView;->touchSlop:I

    .line 48
    invoke-virtual {p0, v1}, Landroid/view/View;->setClickable(Z)V

    .line 49
    invoke-virtual {p0, v1}, Landroid/view/View;->setFocusable(Z)V

    const v1, 0x7f070012

    .line 50
    invoke-virtual {p1, v1}, Landroid/content/Context;->getString(I)Ljava/lang/String;

    move-result-object v1

    invoke-virtual {p0, v1}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    const v1, -0xde8d7c0

    .line 52
    invoke-virtual {v0, v1}, Landroid/graphics/Paint;->setColor(I)V

    .line 53
    sget-object v0, Landroid/graphics/Paint$Style;->STROKE:Landroid/graphics/Paint$Style;

    invoke-virtual {v2, v0}, Landroid/graphics/Paint;->setStyle(Landroid/graphics/Paint$Style;)V

    const v0, 0x3f99999a    # 1.2f

    .line 54
    invoke-static {p1, v0}, Lcom/etherealnymph/dim/Prefs;->dp(Landroid/content/Context;F)I

    move-result v0

    int-to-float v0, v0

    invoke-virtual {v2, v0}, Landroid/graphics/Paint;->setStrokeWidth(F)V

    const v0, -0x658d4401

    .line 55
    invoke-virtual {v2, v0}, Landroid/graphics/Paint;->setColor(I)V

    .line 56
    sget-object v0, Landroid/graphics/Paint$Style;->STROKE:Landroid/graphics/Paint$Style;

    invoke-virtual {v3, v0}, Landroid/graphics/Paint;->setStyle(Landroid/graphics/Paint$Style;)V

    const v0, 0x40133333    # 2.3f

    .line 57
    invoke-static {p1, v0}, Lcom/etherealnymph/dim/Prefs;->dp(Landroid/content/Context;F)I

    move-result v0

    int-to-float v0, v0

    invoke-virtual {v3, v0}, Landroid/graphics/Paint;->setStrokeWidth(F)V

    .line 58
    sget-object v0, Landroid/graphics/Paint$Cap;->ROUND:Landroid/graphics/Paint$Cap;

    invoke-virtual {v3, v0}, Landroid/graphics/Paint;->setStrokeCap(Landroid/graphics/Paint$Cap;)V

    const v0, -0x8d4401

    .line 59
    invoke-virtual {v3, v0}, Landroid/graphics/Paint;->setColor(I)V

    const/high16 v0, 0x40c00000    # 6.0f

    .line 60
    invoke-static {p1, v0}, Lcom/etherealnymph/dim/Prefs;->dp(Landroid/content/Context;F)I

    move-result p1

    int-to-float p1, p1

    invoke-virtual {p0, p1}, Landroid/view/View;->setElevation(F)V

    return-void
.end method


# virtual methods
.method protected final onDraw(Landroid/graphics/Canvas;)V
    .registers 14

    .line 87
    invoke-super {p0, p1}, Landroid/view/View;->onDraw(Landroid/graphics/Canvas;)V

    .line 88
    invoke-virtual {p0}, Landroid/view/View;->getWidth()I

    move-result v0

    int-to-float v0, v0

    const/high16 v1, 0x40000000    # 2.0f

    div-float v5, v0, v1

    .line 89
    invoke-virtual {p0}, Landroid/view/View;->getHeight()I

    move-result v0

    int-to-float v0, v0

    div-float/2addr v0, v1

    .line 90
    invoke-virtual {p0}, Landroid/view/View;->getWidth()I

    move-result v2

    invoke-virtual {p0}, Landroid/view/View;->getHeight()I

    move-result v3

    invoke-static {v2, v3}, Ljava/lang/Math;->min(II)I

    move-result v2

    int-to-float v2, v2

    div-float/2addr v2, v1

    invoke-virtual {p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v1

    const/high16 v3, 0x40e00000    # 7.0f

    invoke-static {v1, v3}, Lcom/etherealnymph/dim/Prefs;->dp(Landroid/content/Context;F)I

    move-result v1

    int-to-float v1, v1

    sub-float/2addr v2, v1

    const v1, 0x3fa66666    # 1.3f

    mul-float/2addr v1, v2

    .line 92
    iget-object v3, p0, Lcom/etherealnymph/dim/FloatingBallView;->haloPaint:Landroid/graphics/Paint;

    invoke-virtual {p1, v5, v0, v1, v3}, Landroid/graphics/Canvas;->drawCircle(FFFLandroid/graphics/Paint;)V

    .line 93
    iget-object v1, p0, Lcom/etherealnymph/dim/FloatingBallView;->discPaint:Landroid/graphics/Paint;

    invoke-virtual {p1, v5, v0, v2, v1}, Landroid/graphics/Canvas;->drawCircle(FFFLandroid/graphics/Paint;)V

    .line 94
    iget-object v1, p0, Lcom/etherealnymph/dim/FloatingBallView;->ringPaint:Landroid/graphics/Paint;

    invoke-virtual {p1, v5, v0, v2, v1}, Landroid/graphics/Canvas;->drawCircle(FFFLandroid/graphics/Paint;)V

    const v1, 0x3ecccccd    # 0.4f

    mul-float/2addr v2, v1

    .line 97
    iget-object v7, p0, Lcom/etherealnymph/dim/FloatingBallView;->glyphRect:Landroid/graphics/RectF;

    sub-float v1, v5, v2

    sub-float v3, v0, v2

    add-float v4, v5, v2

    add-float v6, v0, v2

    invoke-virtual {v7, v1, v3, v4, v6}, Landroid/graphics/RectF;->set(FFFF)V

    const/high16 v8, -0x3d980000    # -58.0f

    const/high16 v9, 0x43940000    # 296.0f

    const/4 v10, 0x0

    .line 98
    iget-object p0, p0, Lcom/etherealnymph/dim/FloatingBallView;->glyphPaint:Landroid/graphics/Paint;

    move-object v6, p1

    move-object v11, p0

    invoke-virtual/range {v6 .. v11}, Landroid/graphics/Canvas;->drawArc(Landroid/graphics/RectF;FFZLandroid/graphics/Paint;)V

    const v1, 0x3f947ae1    # 1.16f

    mul-float/2addr v1, v2

    sub-float v4, v0, v1

    const v1, 0x3dcccccd    # 0.1f

    mul-float/2addr v2, v1

    sub-float v6, v0, v2

    move-object v2, p1

    move v3, v5

    move-object v7, p0

    .line 99
    invoke-virtual/range {v2 .. v7}, Landroid/graphics/Canvas;->drawLine(FFFFLandroid/graphics/Paint;)V

    return-void
.end method

.method protected final onSizeChanged(IIII)V
    .registers 12

    .line 74
    invoke-super {p0, p1, p2, p3, p4}, Landroid/view/View;->onSizeChanged(IIII)V

    int-to-float p3, p1

    const/high16 p4, 0x40000000    # 2.0f

    div-float v1, p3, p4

    int-to-float p3, p2

    div-float v2, p3, p4

    .line 77
    invoke-static {p1, p2}, Ljava/lang/Math;->min(II)I

    move-result p1

    int-to-float p1, p1

    div-float/2addr p1, p4

    invoke-virtual {p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object p2

    const/high16 p3, 0x40e00000    # 7.0f

    invoke-static {p2, p3}, Lcom/etherealnymph/dim/Prefs;->dp(Landroid/content/Context;F)I

    move-result p2

    int-to-float p2, p2

    sub-float/2addr p1, p2

    .line 78
    iget-object p0, p0, Lcom/etherealnymph/dim/FloatingBallView;->haloPaint:Landroid/graphics/Paint;

    new-instance p2, Landroid/graphics/RadialGradient;

    const p3, 0x3fa8f5c3    # 1.32f

    mul-float/2addr p1, p3

    const/high16 p3, 0x3f800000    # 1.0f

    .line 79
    invoke-static {p3, p1}, Ljava/lang/Math;->max(FF)F

    move-result v3

    const p1, 0x2272bbff

    const p3, 0x72bbff

    const p4, 0x5572bbff

    filled-new-array {p4, p1, p3}, [I

    move-result-object v4

    const/4 p1, 0x3

    new-array v5, p1, [F

    fill-array-data v5, :array_48

    sget-object v6, Landroid/graphics/Shader$TileMode;->CLAMP:Landroid/graphics/Shader$TileMode;

    move-object v0, p2

    invoke-direct/range {v0 .. v6}, Landroid/graphics/RadialGradient;-><init>(FFF[I[FLandroid/graphics/Shader$TileMode;)V

    .line 78
    invoke-virtual {p0, p2}, Landroid/graphics/Paint;->setShader(Landroid/graphics/Shader;)Landroid/graphics/Shader;

    return-void

    :array_48
    .array-data 4
        0x0
        0x3f0ccccd    # 0.55f
        0x3f800000    # 1.0f
    .end array-data
.end method

.method public final onTouchEvent(Landroid/view/MotionEvent;)Z
    .registers 8

    .line 104
    invoke-virtual {p1}, Landroid/view/MotionEvent;->getActionMasked()I

    move-result v0

    const/4 v1, 0x1

    if-eqz v0, :cond_a2

    const-wide/16 v2, 0x78

    const/high16 v4, 0x3f800000    # 1.0f

    if-eq v0, v1, :cond_6b

    const/4 v5, 0x2

    if-eq v0, v5, :cond_2c

    const/4 v5, 0x3

    if-eq v0, v5, :cond_18

    .line 138
    invoke-super {p0, p1}, Landroid/view/View;->onTouchEvent(Landroid/view/MotionEvent;)Z

    move-result p0

    return p0

    .line 135
    :cond_18
    invoke-virtual {p0}, Landroid/view/View;->animate()Landroid/view/ViewPropertyAnimator;

    move-result-object p0

    invoke-virtual {p0, v4}, Landroid/view/ViewPropertyAnimator;->scaleX(F)Landroid/view/ViewPropertyAnimator;

    move-result-object p0

    invoke-virtual {p0, v4}, Landroid/view/ViewPropertyAnimator;->scaleY(F)Landroid/view/ViewPropertyAnimator;

    move-result-object p0

    invoke-virtual {p0, v2, v3}, Landroid/view/ViewPropertyAnimator;->setDuration(J)Landroid/view/ViewPropertyAnimator;

    move-result-object p0

    invoke-virtual {p0}, Landroid/view/ViewPropertyAnimator;->start()V

    return v1

    .line 114
    :cond_2c
    invoke-virtual {p1}, Landroid/view/MotionEvent;->getRawX()F

    move-result v0

    iget v2, p0, Lcom/etherealnymph/dim/FloatingBallView;->downRawX:F

    sub-float/2addr v0, v2

    .line 115
    invoke-virtual {p1}, Landroid/view/MotionEvent;->getRawY()F

    move-result p1

    iget v2, p0, Lcom/etherealnymph/dim/FloatingBallView;->downRawY:F

    sub-float/2addr p1, v2

    .line 116
    iget-boolean v2, p0, Lcom/etherealnymph/dim/FloatingBallView;->dragging:Z

    if-nez v2, :cond_4d

    float-to-double v2, v0

    float-to-double v4, p1

    invoke-static {v2, v3, v4, v5}, Ljava/lang/Math;->hypot(DD)D

    move-result-wide v2

    iget v4, p0, Lcom/etherealnymph/dim/FloatingBallView;->touchSlop:I

    int-to-double v4, v4

    cmpl-double v2, v2, v4

    if-lez v2, :cond_4d

    .line 117
    iput-boolean v1, p0, Lcom/etherealnymph/dim/FloatingBallView;->dragging:Z

    .line 119
    :cond_4d
    iget-boolean v2, p0, Lcom/etherealnymph/dim/FloatingBallView;->dragging:Z

    if-eqz v2, :cond_6a

    iget-object v2, p0, Lcom/etherealnymph/dim/FloatingBallView;->listener:Lcom/etherealnymph/dim/DimAccessibilityService$1;

    if-eqz v2, :cond_6a

    .line 120
    iget v3, p0, Lcom/etherealnymph/dim/FloatingBallView;->startX:I

    int-to-float v3, v3

    add-float/2addr v3, v0

    invoke-static {v3}, Ljava/lang/Math;->round(F)I

    move-result v0

    iget p0, p0, Lcom/etherealnymph/dim/FloatingBallView;->startY:I

    int-to-float p0, p0

    add-float/2addr p0, p1

    invoke-static {p0}, Ljava/lang/Math;->round(F)I

    move-result p0

    .line 135
    iget-object p1, v2, Lcom/etherealnymph/dim/DimAccessibilityService$1;->this$0:Lcom/etherealnymph/dim/DimAccessibilityService;

    .line 135
    invoke-static {p1, v0, p0}, Lcom/etherealnymph/dim/DimAccessibilityService;->-$$Nest$mmoveBall(Lcom/etherealnymph/dim/DimAccessibilityService;II)V

    :cond_6a
    return v1

    .line 125
    :cond_6b
    invoke-virtual {p0}, Landroid/view/View;->animate()Landroid/view/ViewPropertyAnimator;

    move-result-object p1

    invoke-virtual {p1, v4}, Landroid/view/ViewPropertyAnimator;->scaleX(F)Landroid/view/ViewPropertyAnimator;

    move-result-object p1

    invoke-virtual {p1, v4}, Landroid/view/ViewPropertyAnimator;->scaleY(F)Landroid/view/ViewPropertyAnimator;

    move-result-object p1

    invoke-virtual {p1, v2, v3}, Landroid/view/ViewPropertyAnimator;->setDuration(J)Landroid/view/ViewPropertyAnimator;

    move-result-object p1

    invoke-virtual {p1}, Landroid/view/ViewPropertyAnimator;->start()V

    .line 126
    iget-boolean p1, p0, Lcom/etherealnymph/dim/FloatingBallView;->dragging:Z

    if-eqz p1, :cond_9e

    .line 127
    iget-object p0, p0, Lcom/etherealnymph/dim/FloatingBallView;->listener:Lcom/etherealnymph/dim/DimAccessibilityService$1;

    if-eqz p0, :cond_a1

    .line 140
    iget-object p0, p0, Lcom/etherealnymph/dim/DimAccessibilityService$1;->this$0:Lcom/etherealnymph/dim/DimAccessibilityService;

    invoke-static {p0}, Lcom/etherealnymph/dim/DimAccessibilityService;->-$$Nest$fgetballParams(Lcom/etherealnymph/dim/DimAccessibilityService;)Landroid/view/WindowManager$LayoutParams;

    move-result-object p1

    if-eqz p1, :cond_a1

    .line 141
    invoke-static {p0}, Lcom/etherealnymph/dim/DimAccessibilityService;->-$$Nest$fgetballParams(Lcom/etherealnymph/dim/DimAccessibilityService;)Landroid/view/WindowManager$LayoutParams;

    move-result-object p1

    iget p1, p1, Landroid/view/WindowManager$LayoutParams;->x:I

    invoke-static {p0}, Lcom/etherealnymph/dim/DimAccessibilityService;->-$$Nest$fgetballParams(Lcom/etherealnymph/dim/DimAccessibilityService;)Landroid/view/WindowManager$LayoutParams;

    move-result-object v0

    iget v0, v0, Landroid/view/WindowManager$LayoutParams;->y:I

    invoke-static {p0, p1, v0}, Lcom/etherealnymph/dim/Prefs;->setBallPosition(Lcom/etherealnymph/dim/DimAccessibilityService;II)V

    goto :goto_a1

    .line 131
    :cond_9e
    invoke-virtual {p0}, Lcom/etherealnymph/dim/FloatingBallView;->performClick()Z

    :cond_a1
    :goto_a1
    return v1

    .line 106
    :cond_a2
    invoke-virtual {p1}, Landroid/view/MotionEvent;->getRawX()F

    move-result v0

    iput v0, p0, Lcom/etherealnymph/dim/FloatingBallView;->downRawX:F

    .line 107
    invoke-virtual {p1}, Landroid/view/MotionEvent;->getRawY()F

    move-result p1

    iput p1, p0, Lcom/etherealnymph/dim/FloatingBallView;->downRawY:F

    .line 108
    iget p1, p0, Lcom/etherealnymph/dim/FloatingBallView;->positionX:I

    iput p1, p0, Lcom/etherealnymph/dim/FloatingBallView;->startX:I

    .line 109
    iget p1, p0, Lcom/etherealnymph/dim/FloatingBallView;->positionY:I

    iput p1, p0, Lcom/etherealnymph/dim/FloatingBallView;->startY:I

    const/4 p1, 0x0

    .line 110
    iput-boolean p1, p0, Lcom/etherealnymph/dim/FloatingBallView;->dragging:Z

    .line 111
    invoke-virtual {p0}, Landroid/view/View;->animate()Landroid/view/ViewPropertyAnimator;

    move-result-object p0

    const p1, 0x3f70a3d7    # 0.94f

    invoke-virtual {p0, p1}, Landroid/view/ViewPropertyAnimator;->scaleX(F)Landroid/view/ViewPropertyAnimator;

    move-result-object p0

    invoke-virtual {p0, p1}, Landroid/view/ViewPropertyAnimator;->scaleY(F)Landroid/view/ViewPropertyAnimator;

    move-result-object p0

    const-wide/16 v2, 0x5a

    invoke-virtual {p0, v2, v3}, Landroid/view/ViewPropertyAnimator;->setDuration(J)Landroid/view/ViewPropertyAnimator;

    move-result-object p0

    invoke-virtual {p0}, Landroid/view/ViewPropertyAnimator;->start()V

    return v1
.end method

.method public final performClick()Z
    .registers 2

    .line 144
    invoke-super {p0}, Landroid/view/View;->performClick()Z

    .line 145
    iget-object p0, p0, Lcom/etherealnymph/dim/FloatingBallView;->listener:Lcom/etherealnymph/dim/DimAccessibilityService$1;

    if-eqz p0, :cond_15

    .line 129
    iget-object p0, p0, Lcom/etherealnymph/dim/DimAccessibilityService$1;->this$0:Lcom/etherealnymph/dim/DimAccessibilityService;

    invoke-static {p0}, Lcom/etherealnymph/dim/DimAccessibilityService;->-$$Nest$fgetball(Lcom/etherealnymph/dim/DimAccessibilityService;)Lcom/etherealnymph/dim/FloatingBallView;

    move-result-object v0

    invoke-static {v0}, Lcom/etherealnymph/dim/Prefs;->click(Landroid/view/View;)V

    const/16 v0, 0x8

    .line 53
    :try_start_12
    invoke-virtual {p0, v0}, Landroid/accessibilityservice/AccessibilityService;->performGlobalAction(I)Z
    :try_end_15
    .catchall {:try_start_12 .. :try_end_15} :catchall_15

    :catchall_15
    :cond_15
    const/4 p0, 0x1

    return p0
.end method

.method final setListener(Lcom/etherealnymph/dim/DimAccessibilityService$1;)V
    .registers 2

    .line 64
    iput-object p1, p0, Lcom/etherealnymph/dim/FloatingBallView;->listener:Lcom/etherealnymph/dim/DimAccessibilityService$1;

    return-void
.end method

.method final setPosition(II)V
    .registers 3

    .line 68
    iput p1, p0, Lcom/etherealnymph/dim/FloatingBallView;->positionX:I

    .line 69
    iput p2, p0, Lcom/etherealnymph/dim/FloatingBallView;->positionY:I

    return-void
.end method

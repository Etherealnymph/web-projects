.class public final Lcom/etherealnymph/courseflow/WheelPicker;
.super Landroid/view/View;
.source "SourceFile"


# instance fields
.field private accumulator:F

.field private lastY:F

.field private max:I

.field private min:I

.field private offset:F

.field private final p:Lcom/etherealnymph/courseflow/Palette;

.field private final paint:Landroid/graphics/Paint;

.field private final rect:Landroid/graphics/RectF;

.field private snap:Landroid/animation/ValueAnimator;

.field private final textPaint:Landroid/text/TextPaint;

.field private value:I


# direct methods
.method public static synthetic $r8$lambda$W712Sy2BOAXQxls9vxx7v3xG_3w(Lcom/etherealnymph/courseflow/WheelPicker;Landroid/animation/ValueAnimator;)V
    .registers 2

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 148
    invoke-virtual {p1}, Landroid/animation/ValueAnimator;->getAnimatedValue()Ljava/lang/Object;

    move-result-object p1

    check-cast p1, Ljava/lang/Float;

    invoke-virtual {p1}, Ljava/lang/Float;->floatValue()F

    move-result p1

    iput p1, p0, Lcom/etherealnymph/courseflow/WheelPicker;->offset:F

    .line 149
    invoke-virtual {p0}, Landroid/view/View;->invalidate()V

    return-void
.end method

.method public constructor <init>(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Palette;III)V
    .registers 8

    .line 36
    invoke-direct {p0, p1}, Landroid/view/View;-><init>(Landroid/content/Context;)V

    .line 18
    new-instance v0, Landroid/graphics/Paint;

    const/4 v1, 0x1

    invoke-direct {v0, v1}, Landroid/graphics/Paint;-><init>(I)V

    iput-object v0, p0, Lcom/etherealnymph/courseflow/WheelPicker;->paint:Landroid/graphics/Paint;

    .line 19
    new-instance v0, Landroid/text/TextPaint;

    invoke-direct {v0, v1}, Landroid/text/TextPaint;-><init>(I)V

    iput-object v0, p0, Lcom/etherealnymph/courseflow/WheelPicker;->textPaint:Landroid/text/TextPaint;

    .line 20
    new-instance v0, Landroid/graphics/RectF;

    invoke-direct {v0}, Landroid/graphics/RectF;-><init>()V

    iput-object v0, p0, Lcom/etherealnymph/courseflow/WheelPicker;->rect:Landroid/graphics/RectF;

    .line 37
    iput-object p2, p0, Lcom/etherealnymph/courseflow/WheelPicker;->p:Lcom/etherealnymph/courseflow/Palette;

    .line 38
    iput p3, p0, Lcom/etherealnymph/courseflow/WheelPicker;->min:I

    .line 39
    iput p4, p0, Lcom/etherealnymph/courseflow/WheelPicker;->max:I

    .line 40
    invoke-static {p4, p5}, Ljava/lang/Math;->min(II)I

    move-result p2

    invoke-static {p3, p2}, Ljava/lang/Math;->max(II)I

    move-result p2

    iput p2, p0, Lcom/etherealnymph/courseflow/WheelPicker;->value:I

    .line 41
    invoke-static {p1}, Landroid/view/ViewConfiguration;->get(Landroid/content/Context;)Landroid/view/ViewConfiguration;

    move-result-object p1

    invoke-virtual {p1}, Landroid/view/ViewConfiguration;->getScaledTouchSlop()I

    .line 42
    invoke-virtual {p0, v1}, Landroid/view/View;->setClickable(Z)V

    .line 43
    invoke-virtual {p0, v1}, Landroid/view/View;->setFocusable(Z)V

    const-string p1, "\u6eda\u52a8\u9009\u62e9\u6570\u503c"

    .line 44
    invoke-virtual {p0, p1}, Landroid/view/View;->setContentDescription(Ljava/lang/CharSequence;)V

    const/4 p1, 0x0

    .line 45
    invoke-virtual {p0, v1, p1}, Landroid/view/View;->setLayerType(ILandroid/graphics/Paint;)V

    return-void
.end method


# virtual methods
.method public final getValue()I
    .registers 1

    .line 53
    iget p0, p0, Lcom/etherealnymph/courseflow/WheelPicker;->value:I

    return p0
.end method

.method protected final onDetachedFromWindow()V
    .registers 2

    .line 156
    iget-object v0, p0, Lcom/etherealnymph/courseflow/WheelPicker;->snap:Landroid/animation/ValueAnimator;

    if-eqz v0, :cond_7

    invoke-virtual {v0}, Landroid/animation/ValueAnimator;->cancel()V

    .line 157
    :cond_7
    invoke-super {p0}, Landroid/view/View;->onDetachedFromWindow()V

    return-void
.end method

.method protected final onDraw(Landroid/graphics/Canvas;)V
    .registers 14

    .line 72
    invoke-super {p0, p1}, Landroid/view/View;->onDraw(Landroid/graphics/Canvas;)V

    .line 73
    invoke-virtual {p0}, Landroid/view/View;->getHeight()I

    move-result v0

    int-to-float v0, v0

    const/high16 v1, 0x40a00000    # 5.0f

    div-float/2addr v0, v1

    .line 74
    invoke-virtual {p0}, Landroid/view/View;->getHeight()I

    move-result v1

    int-to-float v1, v1

    const/high16 v2, 0x40000000    # 2.0f

    div-float/2addr v1, v2

    .line 75
    iget-object v3, p0, Lcom/etherealnymph/courseflow/WheelPicker;->paint:Landroid/graphics/Paint;

    iget-object v4, p0, Lcom/etherealnymph/courseflow/WheelPicker;->p:Lcom/etherealnymph/courseflow/Palette;

    iget v5, v4, Lcom/etherealnymph/courseflow/Palette;->primarySoft:I

    invoke-virtual {v3, v5}, Landroid/graphics/Paint;->setColor(I)V

    .line 76
    iget-object v5, p0, Lcom/etherealnymph/courseflow/WheelPicker;->rect:Landroid/graphics/RectF;

    invoke-virtual {p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v6

    const/high16 v7, 0x40c00000    # 6.0f

    invoke-static {v6, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    int-to-float v6, v6

    div-float v8, v0, v2

    sub-float v9, v1, v8

    .line 77
    invoke-virtual {p0}, Landroid/view/View;->getWidth()I

    move-result v10

    invoke-virtual {p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v11

    invoke-static {v11, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    sub-int/2addr v10, v7

    int-to-float v7, v10

    add-float/2addr v8, v1

    .line 76
    invoke-virtual {v5, v6, v9, v7, v8}, Landroid/graphics/RectF;->set(FFFF)V

    .line 78
    invoke-virtual {p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v6

    const/high16 v7, 0x41400000    # 12.0f

    invoke-static {v6, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v6

    int-to-float v6, v6

    invoke-virtual {p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v8

    invoke-static {v8, v7}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v7

    int-to-float v7, v7

    invoke-virtual {p1, v5, v6, v7, v3}, Landroid/graphics/Canvas;->drawRoundRect(Landroid/graphics/RectF;FFLandroid/graphics/Paint;)V

    .line 80
    iget-object v3, p0, Lcom/etherealnymph/courseflow/WheelPicker;->textPaint:Landroid/text/TextPaint;

    sget-object v5, Landroid/graphics/Paint$Align;->CENTER:Landroid/graphics/Paint$Align;

    invoke-virtual {v3, v5}, Landroid/graphics/Paint;->setTextAlign(Landroid/graphics/Paint$Align;)V

    const/4 v5, -0x3

    :goto_5e
    const/4 v6, 0x3

    if-gt v5, v6, :cond_e4

    .line 82
    iget v6, p0, Lcom/etherealnymph/courseflow/WheelPicker;->value:I

    add-int/2addr v6, v5

    .line 83
    iget v7, p0, Lcom/etherealnymph/courseflow/WheelPicker;->min:I

    if-lt v6, v7, :cond_e0

    iget v7, p0, Lcom/etherealnymph/courseflow/WheelPicker;->max:I

    if-le v6, v7, :cond_6d

    goto :goto_e0

    :cond_6d
    int-to-float v7, v5

    mul-float/2addr v7, v0

    add-float/2addr v7, v1

    .line 84
    iget v8, p0, Lcom/etherealnymph/courseflow/WheelPicker;->offset:F

    add-float/2addr v7, v8

    sub-float v8, v7, v1

    .line 85
    invoke-static {v8}, Ljava/lang/Math;->abs(F)F

    move-result v8

    div-float/2addr v8, v0

    const v9, 0x3fcccccd    # 1.6f

    div-float/2addr v8, v9

    const/high16 v9, 0x3f800000    # 1.0f

    sub-float/2addr v9, v8

    const/4 v8, 0x0

    .line 86
    invoke-static {v8, v9}, Ljava/lang/Math;->max(FF)F

    move-result v8

    const v9, 0x3f0ccccd    # 0.55f

    cmpl-float v9, v8, v9

    if-lez v9, :cond_90

    .line 87
    sget-object v9, Lcom/etherealnymph/courseflow/Ui;->MEDIUM:Landroid/graphics/Typeface;

    goto :goto_92

    :cond_90
    sget-object v9, Lcom/etherealnymph/courseflow/Ui;->REGULAR:Landroid/graphics/Typeface;

    :goto_92
    invoke-virtual {v3, v9}, Landroid/graphics/Paint;->setTypeface(Landroid/graphics/Typeface;)Landroid/graphics/Typeface;

    .line 88
    invoke-virtual {p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v9

    const/high16 v10, 0x41200000    # 10.0f

    mul-float/2addr v10, v8

    const/high16 v11, 0x41700000    # 15.0f

    add-float/2addr v10, v11

    invoke-static {v9, v10}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v9

    int-to-float v9, v9

    invoke-virtual {v3, v9}, Landroid/graphics/Paint;->setTextSize(F)V

    .line 89
    iget v9, v4, Lcom/etherealnymph/courseflow/Palette;->faint:I

    iget v10, v4, Lcom/etherealnymph/courseflow/Palette;->primary:I

    invoke-static {v8, v9, v10}, Lcom/etherealnymph/courseflow/Palette;->blend(FII)I

    move-result v9

    .line 90
    invoke-virtual {v3, v9}, Landroid/graphics/Paint;->setColor(I)V

    const/high16 v9, 0x43110000    # 145.0f

    mul-float/2addr v8, v9

    const/high16 v9, 0x42dc0000    # 110.0f

    add-float/2addr v8, v9

    float-to-int v8, v8

    .line 91
    invoke-virtual {v3, v8}, Landroid/graphics/Paint;->setAlpha(I)V

    .line 92
    invoke-virtual {v3}, Landroid/graphics/Paint;->ascent()F

    move-result v8

    invoke-virtual {v3}, Landroid/graphics/Paint;->descent()F

    move-result v9

    add-float/2addr v9, v8

    div-float/2addr v9, v2

    sub-float/2addr v7, v9

    .line 93
    sget-object v8, Ljava/util/Locale;->CHINA:Ljava/util/Locale;

    invoke-static {v6}, Ljava/lang/Integer;->valueOf(I)Ljava/lang/Integer;

    move-result-object v6

    filled-new-array {v6}, [Ljava/lang/Object;

    move-result-object v6

    const-string v9, "%02d"

    invoke-static {v8, v9, v6}, Ljava/lang/String;->format(Ljava/util/Locale;Ljava/lang/String;[Ljava/lang/Object;)Ljava/lang/String;

    move-result-object v6

    invoke-virtual {p0}, Landroid/view/View;->getWidth()I

    move-result v8

    int-to-float v8, v8

    div-float/2addr v8, v2

    invoke-virtual {p1, v6, v8, v7, v3}, Landroid/graphics/Canvas;->drawText(Ljava/lang/String;FFLandroid/graphics/Paint;)V

    :cond_e0
    :goto_e0
    add-int/lit8 v5, v5, 0x1

    goto/16 :goto_5e

    :cond_e4
    return-void
.end method

.method protected final onMeasure(II)V
    .registers 4

    .line 65
    invoke-static {p1}, Landroid/view/View$MeasureSpec;->getSize(I)I

    move-result p1

    if-nez p1, :cond_10

    .line 66
    invoke-virtual {p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object p1

    const/high16 p2, 0x42f00000    # 120.0f

    invoke-static {p1, p2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p1

    .line 67
    :cond_10
    invoke-virtual {p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object p2

    const/high16 v0, 0x433c0000    # 188.0f

    invoke-static {p2, v0}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result p2

    invoke-virtual {p0, p1, p2}, Landroid/view/View;->setMeasuredDimension(II)V

    return-void
.end method

.method public final onTouchEvent(Landroid/view/MotionEvent;)Z
    .registers 7

    .line 99
    invoke-virtual {p1}, Landroid/view/MotionEvent;->getActionMasked()I

    move-result v0

    const/4 v1, 0x1

    if-eqz v0, :cond_9f

    const/4 v2, 0x2

    const/4 v3, 0x0

    if-eq v0, v1, :cond_64

    if-eq v0, v2, :cond_15

    const/4 v4, 0x3

    if-eq v0, v4, :cond_64

    .line 140
    invoke-super {p0, p1}, Landroid/view/View;->onTouchEvent(Landroid/view/MotionEvent;)Z

    move-result p0

    return p0

    .line 107
    :cond_15
    invoke-virtual {p1}, Landroid/view/MotionEvent;->getY()F

    move-result v0

    iget v2, p0, Lcom/etherealnymph/courseflow/WheelPicker;->lastY:F

    sub-float/2addr v0, v2

    .line 108
    invoke-virtual {p1}, Landroid/view/MotionEvent;->getY()F

    move-result p1

    iput p1, p0, Lcom/etherealnymph/courseflow/WheelPicker;->lastY:F

    .line 109
    iget p1, p0, Lcom/etherealnymph/courseflow/WheelPicker;->accumulator:F

    add-float/2addr p1, v0

    iput p1, p0, Lcom/etherealnymph/courseflow/WheelPicker;->accumulator:F

    .line 110
    invoke-virtual {p0}, Landroid/view/View;->getHeight()I

    move-result p1

    int-to-float p1, p1

    const/high16 v0, 0x40a00000    # 5.0f

    div-float/2addr p1, v0

    .line 111
    :goto_2f
    iget v0, p0, Lcom/etherealnymph/courseflow/WheelPicker;->accumulator:F

    cmpl-float v2, v0, p1

    if-ltz v2, :cond_45

    .line 112
    iget v2, p0, Lcom/etherealnymph/courseflow/WheelPicker;->value:I

    iget v4, p0, Lcom/etherealnymph/courseflow/WheelPicker;->min:I

    if-le v2, v4, :cond_43

    add-int/lit8 v2, v2, -0x1

    .line 113
    iput v2, p0, Lcom/etherealnymph/courseflow/WheelPicker;->value:I

    sub-float/2addr v0, p1

    .line 114
    iput v0, p0, Lcom/etherealnymph/courseflow/WheelPicker;->accumulator:F

    goto :goto_2f

    .line 116
    :cond_43
    iput v3, p0, Lcom/etherealnymph/courseflow/WheelPicker;->accumulator:F

    .line 120
    :cond_45
    :goto_45
    iget v0, p0, Lcom/etherealnymph/courseflow/WheelPicker;->accumulator:F

    neg-float v2, p1

    cmpg-float v2, v0, v2

    if-gtz v2, :cond_5c

    .line 121
    iget v2, p0, Lcom/etherealnymph/courseflow/WheelPicker;->value:I

    iget v4, p0, Lcom/etherealnymph/courseflow/WheelPicker;->max:I

    if-ge v2, v4, :cond_5a

    add-int/lit8 v2, v2, 0x1

    .line 122
    iput v2, p0, Lcom/etherealnymph/courseflow/WheelPicker;->value:I

    add-float/2addr v0, p1

    .line 123
    iput v0, p0, Lcom/etherealnymph/courseflow/WheelPicker;->accumulator:F

    goto :goto_45

    .line 125
    :cond_5a
    iput v3, p0, Lcom/etherealnymph/courseflow/WheelPicker;->accumulator:F

    .line 129
    :cond_5c
    iget p1, p0, Lcom/etherealnymph/courseflow/WheelPicker;->accumulator:F

    iput p1, p0, Lcom/etherealnymph/courseflow/WheelPicker;->offset:F

    .line 130
    invoke-virtual {p0}, Landroid/view/View;->invalidate()V

    return v1

    .line 134
    :cond_64
    invoke-virtual {p0}, Landroid/view/View;->getParent()Landroid/view/ViewParent;

    move-result-object p1

    const/4 v0, 0x0

    if-eqz p1, :cond_72

    invoke-virtual {p0}, Landroid/view/View;->getParent()Landroid/view/ViewParent;

    move-result-object p1

    invoke-interface {p1, v0}, Landroid/view/ViewParent;->requestDisallowInterceptTouchEvent(Z)V

    .line 144
    :cond_72
    iget-object p1, p0, Lcom/etherealnymph/courseflow/WheelPicker;->snap:Landroid/animation/ValueAnimator;

    if-eqz p1, :cond_79

    invoke-virtual {p1}, Landroid/animation/ValueAnimator;->cancel()V

    :cond_79
    new-array p1, v2, [F

    .line 145
    iget v2, p0, Lcom/etherealnymph/courseflow/WheelPicker;->offset:F

    aput v2, p1, v0

    aput v3, p1, v1

    invoke-static {p1}, Landroid/animation/ValueAnimator;->ofFloat([F)Landroid/animation/ValueAnimator;

    move-result-object p1

    iput-object p1, p0, Lcom/etherealnymph/courseflow/WheelPicker;->snap:Landroid/animation/ValueAnimator;

    const-wide/16 v2, 0x6e

    .line 146
    invoke-virtual {p1, v2, v3}, Landroid/animation/ValueAnimator;->setDuration(J)Landroid/animation/ValueAnimator;

    .line 147
    iget-object p1, p0, Lcom/etherealnymph/courseflow/WheelPicker;->snap:Landroid/animation/ValueAnimator;

    new-instance v0, Lcom/etherealnymph/courseflow/WheelPicker$$ExternalSyntheticLambda0;

    invoke-direct {v0, p0}, Lcom/etherealnymph/courseflow/WheelPicker$$ExternalSyntheticLambda0;-><init>(Lcom/etherealnymph/courseflow/WheelPicker;)V

    invoke-virtual {p1, v0}, Landroid/animation/ValueAnimator;->addUpdateListener(Landroid/animation/ValueAnimator$AnimatorUpdateListener;)V

    .line 151
    iget-object p1, p0, Lcom/etherealnymph/courseflow/WheelPicker;->snap:Landroid/animation/ValueAnimator;

    invoke-virtual {p1}, Landroid/animation/ValueAnimator;->start()V

    .line 162
    invoke-super {p0}, Landroid/view/View;->performClick()Z

    return v1

    .line 101
    :cond_9f
    invoke-virtual {p1}, Landroid/view/MotionEvent;->getY()F

    move-result p1

    iput p1, p0, Lcom/etherealnymph/courseflow/WheelPicker;->lastY:F

    .line 102
    iget p1, p0, Lcom/etherealnymph/courseflow/WheelPicker;->offset:F

    iput p1, p0, Lcom/etherealnymph/courseflow/WheelPicker;->accumulator:F

    .line 103
    iget-object p1, p0, Lcom/etherealnymph/courseflow/WheelPicker;->snap:Landroid/animation/ValueAnimator;

    if-eqz p1, :cond_b0

    invoke-virtual {p1}, Landroid/animation/ValueAnimator;->cancel()V

    .line 104
    :cond_b0
    invoke-virtual {p0}, Landroid/view/View;->getParent()Landroid/view/ViewParent;

    move-result-object p1

    if-eqz p1, :cond_bd

    invoke-virtual {p0}, Landroid/view/View;->getParent()Landroid/view/ViewParent;

    move-result-object p0

    invoke-interface {p0, v1}, Landroid/view/ViewParent;->requestDisallowInterceptTouchEvent(Z)V

    :cond_bd
    return v1
.end method

.method public final performClick()Z
    .registers 1

    .line 162
    invoke-super {p0}, Landroid/view/View;->performClick()Z

    const/4 p0, 0x1

    return p0
.end method

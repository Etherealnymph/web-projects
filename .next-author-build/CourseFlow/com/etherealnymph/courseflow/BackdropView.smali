.class public final Lcom/etherealnymph/courseflow/BackdropView;
.super Landroid/view/View;
.source "SourceFile"


# instance fields
.field private h:F

.field private final paint:Landroid/graphics/Paint;

.field private final palette:Lcom/etherealnymph/courseflow/Palette;

.field private w:F


# direct methods
.method public constructor <init>(Landroid/content/Context;Lcom/etherealnymph/courseflow/Palette;)V
    .registers 4

    .line 21
    invoke-direct {p0, p1}, Landroid/view/View;-><init>(Landroid/content/Context;)V

    .line 16
    new-instance p1, Landroid/graphics/Paint;

    const/4 v0, 0x1

    invoke-direct {p1, v0}, Landroid/graphics/Paint;-><init>(I)V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/BackdropView;->paint:Landroid/graphics/Paint;

    .line 22
    iput-object p2, p0, Lcom/etherealnymph/courseflow/BackdropView;->palette:Lcom/etherealnymph/courseflow/Palette;

    const/4 p1, 0x2

    .line 23
    invoke-virtual {p0, p1}, Landroid/view/View;->setImportantForAccessibility(I)V

    const/4 p1, 0x0

    .line 24
    invoke-virtual {p0, v0, p1}, Landroid/view/View;->setLayerType(ILandroid/graphics/Paint;)V

    return-void
.end method


# virtual methods
.method protected final onDraw(Landroid/graphics/Canvas;)V
    .registers 29

    move-object/from16 v0, p0

    move-object/from16 v7, p1

    .line 36
    invoke-super/range {p0 .. p1}, Landroid/view/View;->onDraw(Landroid/graphics/Canvas;)V

    .line 37
    iget v1, v0, Lcom/etherealnymph/courseflow/BackdropView;->w:F

    const/4 v2, 0x0

    cmpg-float v1, v1, v2

    if-lez v1, :cond_132

    iget v1, v0, Lcom/etherealnymph/courseflow/BackdropView;->h:F

    cmpg-float v1, v1, v2

    if-gtz v1, :cond_16

    goto/16 :goto_132

    .line 38
    :cond_16
    iget-object v8, v0, Lcom/etherealnymph/courseflow/BackdropView;->palette:Lcom/etherealnymph/courseflow/Palette;

    iget v1, v8, Lcom/etherealnymph/courseflow/Palette;->bg:I

    invoke-virtual {v7, v1}, Landroid/graphics/Canvas;->drawColor(I)V

    .line 40
    iget-object v9, v0, Lcom/etherealnymph/courseflow/BackdropView;->paint:Landroid/graphics/Paint;

    new-instance v1, Landroid/graphics/RadialGradient;

    iget v2, v0, Lcom/etherealnymph/courseflow/BackdropView;->w:F

    const v3, 0x3f6b851f    # 0.92f

    mul-float v11, v2, v3

    iget v3, v0, Lcom/etherealnymph/courseflow/BackdropView;->h:F

    const v17, 0x3d75c28f    # 0.06f

    mul-float v12, v3, v17

    const v3, 0x3f59999a    # 0.85f

    mul-float v13, v2, v3

    const/4 v6, 0x2

    new-array v14, v6, [I

    iget v2, v8, Lcom/etherealnymph/courseflow/Palette;->primary:I

    .line 41
    iget-boolean v3, v8, Lcom/etherealnymph/courseflow/Palette;->dark:Z

    if-eqz v3, :cond_40

    const/16 v3, 0x2e

    goto :goto_42

    :cond_40
    const/16 v3, 0x1c

    :goto_42
    invoke-static {v2, v3}, Lcom/etherealnymph/courseflow/Palette;->alpha(II)I

    move-result v2

    const/16 v18, 0x0

    aput v2, v14, v18

    const/16 v19, 0x1

    aput v18, v14, v19

    const/4 v15, 0x0

    sget-object v16, Landroid/graphics/Shader$TileMode;->CLAMP:Landroid/graphics/Shader$TileMode;

    move-object v10, v1

    invoke-direct/range {v10 .. v16}, Landroid/graphics/RadialGradient;-><init>(FFF[I[FLandroid/graphics/Shader$TileMode;)V

    .line 40
    invoke-virtual {v9, v1}, Landroid/graphics/Paint;->setShader(Landroid/graphics/Shader;)Landroid/graphics/Shader;

    const/4 v2, 0x0

    const/4 v3, 0x0

    .line 43
    iget v4, v0, Lcom/etherealnymph/courseflow/BackdropView;->w:F

    iget v5, v0, Lcom/etherealnymph/courseflow/BackdropView;->h:F

    move-object/from16 v1, p1

    move v10, v6

    move-object v6, v9

    invoke-virtual/range {v1 .. v6}, Landroid/graphics/Canvas;->drawRect(FFFFLandroid/graphics/Paint;)V

    .line 45
    new-instance v1, Landroid/graphics/RadialGradient;

    iget v2, v0, Lcom/etherealnymph/courseflow/BackdropView;->w:F

    neg-float v3, v2

    const v4, 0x3e19999a    # 0.15f

    mul-float v21, v3, v4

    iget v3, v0, Lcom/etherealnymph/courseflow/BackdropView;->h:F

    const v4, 0x3f47ae14    # 0.78f

    mul-float v22, v3, v4

    const v3, 0x3f666666    # 0.9f

    mul-float v23, v2, v3

    new-array v2, v10, [I

    iget v3, v8, Lcom/etherealnymph/courseflow/Palette;->accent:I

    .line 46
    iget-boolean v4, v8, Lcom/etherealnymph/courseflow/Palette;->dark:Z

    if-eqz v4, :cond_86

    const/16 v4, 0x1a

    goto :goto_88

    :cond_86
    const/16 v4, 0x10

    :goto_88
    invoke-static {v3, v4}, Lcom/etherealnymph/courseflow/Palette;->alpha(II)I

    move-result v3

    aput v3, v2, v18

    aput v18, v2, v19

    const/16 v25, 0x0

    sget-object v26, Landroid/graphics/Shader$TileMode;->CLAMP:Landroid/graphics/Shader$TileMode;

    move-object/from16 v20, v1

    move-object/from16 v24, v2

    invoke-direct/range {v20 .. v26}, Landroid/graphics/RadialGradient;-><init>(FFF[I[FLandroid/graphics/Shader$TileMode;)V

    .line 45
    invoke-virtual {v9, v1}, Landroid/graphics/Paint;->setShader(Landroid/graphics/Shader;)Landroid/graphics/Shader;

    const/4 v2, 0x0

    const/4 v3, 0x0

    .line 48
    iget v4, v0, Lcom/etherealnymph/courseflow/BackdropView;->w:F

    iget v5, v0, Lcom/etherealnymph/courseflow/BackdropView;->h:F

    move-object/from16 v1, p1

    move-object v6, v9

    invoke-virtual/range {v1 .. v6}, Landroid/graphics/Canvas;->drawRect(FFFFLandroid/graphics/Paint;)V

    .line 50
    new-instance v1, Landroid/graphics/LinearGradient;

    const/16 v19, 0x0

    iget v2, v0, Lcom/etherealnymph/courseflow/BackdropView;->h:F

    const v3, 0x3f3851ec    # 0.72f

    mul-float v20, v2, v3

    const/16 v21, 0x0

    const/16 v23, 0x0

    iget v4, v8, Lcom/etherealnymph/courseflow/Palette;->bgAlt:I

    .line 51
    iget-boolean v5, v8, Lcom/etherealnymph/courseflow/Palette;->dark:Z

    if-eqz v5, :cond_c2

    const/16 v5, 0x96

    goto :goto_c4

    :cond_c2
    const/16 v5, 0x5a

    :goto_c4
    invoke-static {v4, v5}, Lcom/etherealnymph/courseflow/Palette;->alpha(II)I

    move-result v24

    sget-object v25, Landroid/graphics/Shader$TileMode;->CLAMP:Landroid/graphics/Shader$TileMode;

    move-object/from16 v18, v1

    move/from16 v22, v2

    invoke-direct/range {v18 .. v25}, Landroid/graphics/LinearGradient;-><init>(FFFFIILandroid/graphics/Shader$TileMode;)V

    .line 50
    invoke-virtual {v9, v1}, Landroid/graphics/Paint;->setShader(Landroid/graphics/Shader;)Landroid/graphics/Shader;

    const/4 v2, 0x0

    .line 53
    iget v5, v0, Lcom/etherealnymph/courseflow/BackdropView;->h:F

    mul-float/2addr v3, v5

    iget v4, v0, Lcom/etherealnymph/courseflow/BackdropView;->w:F

    move-object/from16 v1, p1

    move-object v6, v9

    invoke-virtual/range {v1 .. v6}, Landroid/graphics/Canvas;->drawRect(FFFFLandroid/graphics/Paint;)V

    const/4 v1, 0x0

    .line 55
    invoke-virtual {v9, v1}, Landroid/graphics/Paint;->setShader(Landroid/graphics/Shader;)Landroid/graphics/Shader;

    .line 56
    iget v1, v8, Lcom/etherealnymph/courseflow/Palette;->ink:I

    iget-boolean v2, v8, Lcom/etherealnymph/courseflow/Palette;->dark:Z

    if-eqz v2, :cond_ed

    const/16 v2, 0xc

    goto :goto_ef

    :cond_ed
    const/16 v2, 0x8

    :goto_ef
    invoke-static {v1, v2}, Lcom/etherealnymph/courseflow/Palette;->alpha(II)I

    move-result v1

    invoke-virtual {v9, v1}, Landroid/graphics/Paint;->setColor(I)V

    .line 57
    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v1

    const/high16 v2, 0x41d00000    # 26.0f

    invoke-static {v1, v2}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v1

    int-to-float v1, v1

    .line 58
    invoke-virtual/range {p0 .. p0}, Landroid/view/View;->getContext()Landroid/content/Context;

    move-result-object v2

    const v3, 0x3f333333    # 0.7f

    invoke-static {v2, v3}, Lcom/etherealnymph/courseflow/Ui;->dp(Landroid/content/Context;F)I

    move-result v2

    int-to-float v2, v2

    .line 59
    iget v3, v0, Lcom/etherealnymph/courseflow/BackdropView;->w:F

    mul-float v3, v3, v17

    :goto_111
    iget v4, v0, Lcom/etherealnymph/courseflow/BackdropView;->w:F

    const v5, 0x3f70a3d7    # 0.94f

    mul-float/2addr v4, v5

    cmpg-float v4, v3, v4

    if-gez v4, :cond_132

    .line 60
    iget v4, v0, Lcom/etherealnymph/courseflow/BackdropView;->h:F

    const v5, 0x3e3851ec    # 0.18f

    mul-float/2addr v4, v5

    :goto_121
    iget v5, v0, Lcom/etherealnymph/courseflow/BackdropView;->h:F

    const v6, 0x3ed70a3d    # 0.42f

    mul-float/2addr v5, v6

    cmpg-float v5, v4, v5

    if-gez v5, :cond_130

    .line 61
    invoke-virtual {v7, v3, v4, v2, v9}, Landroid/graphics/Canvas;->drawCircle(FFFLandroid/graphics/Paint;)V

    add-float/2addr v4, v1

    goto :goto_121

    :cond_130
    add-float/2addr v3, v1

    goto :goto_111

    :cond_132
    :goto_132
    return-void
.end method

.method protected final onSizeChanged(IIII)V
    .registers 5

    int-to-float p1, p1

    .line 29
    iput p1, p0, Lcom/etherealnymph/courseflow/BackdropView;->w:F

    int-to-float p1, p2

    .line 30
    iput p1, p0, Lcom/etherealnymph/courseflow/BackdropView;->h:F

    .line 31
    invoke-virtual {p0}, Landroid/view/View;->invalidate()V

    return-void
.end method

.class public final Lcom/etherealnymph/courseflow/RichEditText$AttachmentSpan;
.super Landroid/text/style/ReplacementSpan;
.source "SourceFile"


# instance fields
.field final attachment:Lcom/etherealnymph/courseflow/Store$Attachment;

.field private final bitmap:Landroid/graphics/Bitmap;

.field private final height:I

.field final p:Lcom/etherealnymph/courseflow/Palette;

.field private final width:I


# direct methods
.method constructor <init>(Lcom/etherealnymph/courseflow/Store$Attachment;Lcom/etherealnymph/courseflow/Palette;)V
    .registers 6

    .line 748
    invoke-direct {p0}, Landroid/text/style/ReplacementSpan;-><init>()V

    .line 749
    iput-object p1, p0, Lcom/etherealnymph/courseflow/RichEditText$AttachmentSpan;->attachment:Lcom/etherealnymph/courseflow/Store$Attachment;

    .line 750
    iput-object p2, p0, Lcom/etherealnymph/courseflow/RichEditText$AttachmentSpan;->p:Lcom/etherealnymph/courseflow/Palette;

    .line 754
    iget-object p2, p1, Lcom/etherealnymph/courseflow/Store$Attachment;->type:Ljava/lang/String;

    const-string v0, "image"

    invoke-virtual {v0, p2}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result p2

    const/4 v0, 0x0

    if-eqz p2, :cond_5a

    .line 755
    iget-object p1, p1, Lcom/etherealnymph/courseflow/Store$Attachment;->path:Ljava/lang/String;

    const/16 p2, 0x2d0

    invoke-static {p2, p2, p1}, Lcom/etherealnymph/courseflow/Pickers;->decodeImage(IILjava/lang/String;)Landroid/graphics/Bitmap;

    move-result-object p1

    if-eqz p1, :cond_5b

    .line 757
    invoke-static {}, Landroid/content/res/Resources;->getSystem()Landroid/content/res/Resources;

    move-result-object p2

    .line 758
    invoke-virtual {p2}, Landroid/content/res/Resources;->getDisplayMetrics()Landroid/util/DisplayMetrics;

    move-result-object p2

    iget p2, p2, Landroid/util/DisplayMetrics;->density:F

    const/high16 v0, 0x42e00000    # 112.0f

    mul-float/2addr v0, p2

    const/high16 v1, 0x43100000    # 144.0f

    mul-float/2addr p2, v1

    .line 761
    invoke-virtual {p1}, Landroid/graphics/Bitmap;->getWidth()I

    move-result v1

    int-to-float v1, v1

    div-float/2addr v0, v1

    invoke-virtual {p1}, Landroid/graphics/Bitmap;->getHeight()I

    move-result v1

    int-to-float v1, v1

    div-float/2addr p2, v1

    invoke-static {v0, p2}, Ljava/lang/Math;->min(FF)F

    move-result p2

    const/high16 v0, 0x3f800000    # 1.0f

    invoke-static {v0, p2}, Ljava/lang/Math;->min(FF)F

    move-result p2

    .line 762
    invoke-virtual {p1}, Landroid/graphics/Bitmap;->getWidth()I

    move-result v0

    int-to-float v0, v0

    mul-float/2addr v0, p2

    float-to-int v0, v0

    const/4 v1, 0x1

    invoke-static {v1, v0}, Ljava/lang/Math;->max(II)I

    move-result v0

    .line 763
    invoke-virtual {p1}, Landroid/graphics/Bitmap;->getHeight()I

    move-result v2

    int-to-float v2, v2

    mul-float/2addr v2, p2

    float-to-int p2, v2

    invoke-static {v1, p2}, Ljava/lang/Math;->max(II)I

    move-result p2

    goto :goto_5c

    :cond_5a
    const/4 p1, 0x0

    :cond_5b
    move p2, v0

    .line 766
    :goto_5c
    iput-object p1, p0, Lcom/etherealnymph/courseflow/RichEditText$AttachmentSpan;->bitmap:Landroid/graphics/Bitmap;

    .line 767
    iput v0, p0, Lcom/etherealnymph/courseflow/RichEditText$AttachmentSpan;->width:I

    .line 768
    iput p2, p0, Lcom/etherealnymph/courseflow/RichEditText$AttachmentSpan;->height:I

    return-void
.end method

.method private label()Ljava/lang/String;
    .registers 3

    .line 810
    iget-object p0, p0, Lcom/etherealnymph/courseflow/RichEditText$AttachmentSpan;->attachment:Lcom/etherealnymph/courseflow/Store$Attachment;

    iget-object v0, p0, Lcom/etherealnymph/courseflow/Store$Attachment;->type:Ljava/lang/String;

    const-string v1, "image"

    invoke-virtual {v1, v0}, Ljava/lang/String;->equals(Ljava/lang/Object;)Z

    move-result v0

    if-eqz v0, :cond_f

    const-string v0, "\u25a7 "

    goto :goto_11

    :cond_f
    const-string v0, "\u25a4 "

    .line 811
    :goto_11
    iget-object v1, p0, Lcom/etherealnymph/courseflow/Store$Attachment;->name:Ljava/lang/String;

    invoke-virtual {v1}, Ljava/lang/String;->isEmpty()Z

    move-result v1

    if-eqz v1, :cond_1e

    invoke-static {p0}, Lcom/etherealnymph/courseflow/Pickers;->typeLabel(Lcom/etherealnymph/courseflow/Store$Attachment;)Ljava/lang/String;

    move-result-object p0

    goto :goto_20

    :cond_1e
    iget-object p0, p0, Lcom/etherealnymph/courseflow/Store$Attachment;->name:Ljava/lang/String;

    :goto_20
    new-instance v1, Ljava/lang/StringBuilder;

    invoke-direct {v1}, Ljava/lang/StringBuilder;-><init>()V

    invoke-virtual {v1, v0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1, p0}, Ljava/lang/StringBuilder;->append(Ljava/lang/String;)Ljava/lang/StringBuilder;

    invoke-virtual {v1}, Ljava/lang/StringBuilder;->toString()Ljava/lang/String;

    move-result-object p0

    return-object p0
.end method


# virtual methods
.method public final draw(Landroid/graphics/Canvas;Ljava/lang/CharSequence;IIFIIILandroid/graphics/Paint;)V
    .registers 24

    move-object v0, p0

    move-object v8, p1

    move/from16 v9, p5

    move/from16 v10, p7

    move-object/from16 v11, p9

    .line 796
    iget-object v1, v0, Lcom/etherealnymph/courseflow/RichEditText$AttachmentSpan;->bitmap:Landroid/graphics/Bitmap;

    if-eqz v1, :cond_2d

    .line 797
    new-instance v2, Landroid/graphics/Rect;

    invoke-virtual {v1}, Landroid/graphics/Bitmap;->getWidth()I

    move-result v3

    invoke-virtual {v1}, Landroid/graphics/Bitmap;->getHeight()I

    move-result v4

    const/4 v5, 0x0

    invoke-direct {v2, v5, v5, v3, v4}, Landroid/graphics/Rect;-><init>(IIII)V

    .line 798
    new-instance v3, Landroid/graphics/RectF;

    iget v4, v0, Lcom/etherealnymph/courseflow/RichEditText$AttachmentSpan;->height:I

    sub-int v4, v10, v4

    int-to-float v4, v4

    iget v0, v0, Lcom/etherealnymph/courseflow/RichEditText$AttachmentSpan;->width:I

    int-to-float v0, v0

    add-float/2addr v0, v9

    int-to-float v5, v10

    invoke-direct {v3, v9, v4, v0, v5}, Landroid/graphics/RectF;-><init>(FFFF)V

    .line 799
    invoke-virtual {p1, v1, v2, v3, v11}, Landroid/graphics/Canvas;->drawBitmap(Landroid/graphics/Bitmap;Landroid/graphics/Rect;Landroid/graphics/RectF;Landroid/graphics/Paint;)V

    return-void

    .line 802
    :cond_2d
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditText$AttachmentSpan;->label()Ljava/lang/String;

    move-result-object v12

    .line 803
    iget-object v13, v0, Lcom/etherealnymph/courseflow/RichEditText$AttachmentSpan;->p:Lcom/etherealnymph/courseflow/Palette;

    iget v0, v13, Lcom/etherealnymph/courseflow/Palette;->primarySoft:I

    invoke-virtual {v11, v0}, Landroid/graphics/Paint;->setColor(I)V

    add-int/lit8 v0, p6, 0x2

    int-to-float v2, v0

    .line 804
    invoke-virtual {v11, v12}, Landroid/graphics/Paint;->measureText(Ljava/lang/String;)F

    move-result v0

    add-float v3, v0, v9

    add-int/lit8 v0, p8, -0x2

    int-to-float v4, v0

    const/high16 v5, 0x40c00000    # 6.0f

    const/high16 v6, 0x40c00000    # 6.0f

    move-object v0, p1

    move/from16 v1, p5

    move-object/from16 v7, p9

    invoke-virtual/range {v0 .. v7}, Landroid/graphics/Canvas;->drawRoundRect(FFFFFFLandroid/graphics/Paint;)V

    .line 805
    iget v0, v13, Lcom/etherealnymph/courseflow/Palette;->primary:I

    invoke-virtual {v11, v0}, Landroid/graphics/Paint;->setColor(I)V

    const/high16 v0, 0x40400000    # 3.0f

    add-float/2addr v0, v9

    add-int/lit8 v1, v10, -0x3

    int-to-float v1, v1

    .line 806
    invoke-virtual {p1, v12, v0, v1, v11}, Landroid/graphics/Canvas;->drawText(Ljava/lang/String;FFLandroid/graphics/Paint;)V

    return-void
.end method

.method public final getSize(Landroid/graphics/Paint;Ljava/lang/CharSequence;IILandroid/graphics/Paint$FontMetricsInt;)I
    .registers 6

    .line 781
    iget-object p2, p0, Lcom/etherealnymph/courseflow/RichEditText$AttachmentSpan;->bitmap:Landroid/graphics/Bitmap;

    if-eqz p2, :cond_16

    if-eqz p5, :cond_13

    .line 783
    iget p1, p0, Lcom/etherealnymph/courseflow/RichEditText$AttachmentSpan;->height:I

    neg-int p2, p1

    iput p2, p5, Landroid/graphics/Paint$FontMetricsInt;->ascent:I

    neg-int p1, p1

    .line 784
    iput p1, p5, Landroid/graphics/Paint$FontMetricsInt;->top:I

    const/4 p1, 0x0

    .line 785
    iput p1, p5, Landroid/graphics/Paint$FontMetricsInt;->descent:I

    .line 786
    iput p1, p5, Landroid/graphics/Paint$FontMetricsInt;->bottom:I

    .line 788
    :cond_13
    iget p0, p0, Lcom/etherealnymph/courseflow/RichEditText$AttachmentSpan;->width:I

    return p0

    .line 790
    :cond_16
    invoke-direct {p0}, Lcom/etherealnymph/courseflow/RichEditText$AttachmentSpan;->label()Ljava/lang/String;

    move-result-object p0

    invoke-virtual {p1, p0}, Landroid/graphics/Paint;->measureText(Ljava/lang/String;)F

    move-result p0

    float-to-int p0, p0

    return p0
.end method

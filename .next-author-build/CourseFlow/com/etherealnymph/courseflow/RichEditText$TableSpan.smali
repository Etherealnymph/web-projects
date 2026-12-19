.class public final Lcom/etherealnymph/courseflow/RichEditText$TableSpan;
.super Landroid/text/style/ReplacementSpan;
.source "SourceFile"


# instance fields
.field final markup:Ljava/lang/String;

.field final p:Lcom/etherealnymph/courseflow/Palette;


# direct methods
.method constructor <init>(Ljava/lang/String;Lcom/etherealnymph/courseflow/Palette;)V
    .registers 3

    .line 721
    invoke-direct {p0}, Landroid/text/style/ReplacementSpan;-><init>()V

    .line 722
    iput-object p1, p0, Lcom/etherealnymph/courseflow/RichEditText$TableSpan;->markup:Ljava/lang/String;

    .line 723
    iput-object p2, p0, Lcom/etherealnymph/courseflow/RichEditText$TableSpan;->p:Lcom/etherealnymph/courseflow/Palette;

    return-void
.end method


# virtual methods
.method public final draw(Landroid/graphics/Canvas;Ljava/lang/CharSequence;IIFIIILandroid/graphics/Paint;)V
    .registers 16

    .line 734
    iget-object p0, p0, Lcom/etherealnymph/courseflow/RichEditText$TableSpan;->p:Lcom/etherealnymph/courseflow/Palette;

    iget p2, p0, Lcom/etherealnymph/courseflow/Palette;->primarySoft:I

    invoke-virtual {p9, p2}, Landroid/graphics/Paint;->setColor(I)V

    add-int/lit8 p6, p6, 0x2

    int-to-float v2, p6

    const-string p2, "\u25a6 \u8868\u683c"

    .line 728
    invoke-virtual {p9, p2}, Landroid/graphics/Paint;->measureText(Ljava/lang/String;)F

    move-result p3

    float-to-int p3, p3

    add-int/lit8 p3, p3, 0xa

    int-to-float p3, p3

    add-float v3, p5, p3

    add-int/lit8 p8, p8, -0x2

    int-to-float v4, p8

    move-object v0, p1

    move v1, p5

    move-object v5, p9

    .line 735
    invoke-virtual/range {v0 .. v5}, Landroid/graphics/Canvas;->drawRect(FFFFLandroid/graphics/Paint;)V

    .line 736
    iget p0, p0, Lcom/etherealnymph/courseflow/Palette;->primary:I

    invoke-virtual {p9, p0}, Landroid/graphics/Paint;->setColor(I)V

    const/high16 p0, 0x40800000    # 4.0f

    add-float/2addr p5, p0

    add-int/lit8 p7, p7, -0x3

    int-to-float p0, p7

    .line 737
    invoke-virtual {p1, p2, p5, p0, p9}, Landroid/graphics/Canvas;->drawText(Ljava/lang/String;FFLandroid/graphics/Paint;)V

    return-void
.end method

.method public final getSize(Landroid/graphics/Paint;Ljava/lang/CharSequence;IILandroid/graphics/Paint$FontMetricsInt;)I
    .registers 6

    const-string p0, "\u25a6 \u8868\u683c"

    .line 728
    invoke-virtual {p1, p0}, Landroid/graphics/Paint;->measureText(Ljava/lang/String;)F

    move-result p0

    float-to-int p0, p0

    add-int/lit8 p0, p0, 0xa

    return p0
.end method

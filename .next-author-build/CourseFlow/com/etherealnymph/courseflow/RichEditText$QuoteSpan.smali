.class public final Lcom/etherealnymph/courseflow/RichEditText$QuoteSpan;
.super Landroid/text/style/MetricAffectingSpan;
.source "SourceFile"


# instance fields
.field final color:I


# direct methods
.method constructor <init>(I)V
    .registers 2

    .line 700
    invoke-direct {p0}, Landroid/text/style/MetricAffectingSpan;-><init>()V

    .line 701
    iput p1, p0, Lcom/etherealnymph/courseflow/RichEditText$QuoteSpan;->color:I

    return-void
.end method


# virtual methods
.method public final updateDrawState(Landroid/text/TextPaint;)V
    .registers 3

    .line 706
    iget p0, p0, Lcom/etherealnymph/courseflow/RichEditText$QuoteSpan;->color:I

    invoke-virtual {p1, p0}, Landroid/graphics/Paint;->setColor(I)V

    const p0, 0x330f7a64

    .line 707
    iput p0, p1, Landroid/text/TextPaint;->bgColor:I

    .line 708
    sget-object p0, Landroid/graphics/Typeface;->DEFAULT:Landroid/graphics/Typeface;

    const/4 v0, 0x2

    invoke-static {p0, v0}, Landroid/graphics/Typeface;->create(Landroid/graphics/Typeface;I)Landroid/graphics/Typeface;

    move-result-object p0

    invoke-virtual {p1, p0}, Landroid/graphics/Paint;->setTypeface(Landroid/graphics/Typeface;)Landroid/graphics/Typeface;

    return-void
.end method

.method public final updateMeasureState(Landroid/text/TextPaint;)V
    .registers 3

    .line 713
    sget-object p0, Landroid/graphics/Typeface;->DEFAULT:Landroid/graphics/Typeface;

    const/4 v0, 0x2

    invoke-static {p0, v0}, Landroid/graphics/Typeface;->create(Landroid/graphics/Typeface;I)Landroid/graphics/Typeface;

    move-result-object p0

    invoke-virtual {p1, p0}, Landroid/graphics/Paint;->setTypeface(Landroid/graphics/Typeface;)Landroid/graphics/Typeface;

    return-void
.end method

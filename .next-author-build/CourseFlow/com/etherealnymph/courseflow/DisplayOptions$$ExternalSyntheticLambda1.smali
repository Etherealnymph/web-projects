.class public final synthetic Lcom/etherealnymph/courseflow/DisplayOptions$$ExternalSyntheticLambda1;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnLayoutChangeListener;


# instance fields
.field public final synthetic f$0:Landroid/view/View;

.field public final synthetic f$1:I


# direct methods
.method public synthetic constructor <init>(ILandroid/widget/LinearLayout;)V
    .registers 3

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p2, p0, Lcom/etherealnymph/courseflow/DisplayOptions$$ExternalSyntheticLambda1;->f$0:Landroid/view/View;

    iput p1, p0, Lcom/etherealnymph/courseflow/DisplayOptions$$ExternalSyntheticLambda1;->f$1:I

    return-void
.end method


# virtual methods
.method public final onLayoutChange(Landroid/view/View;IIIIIIII)V
    .registers 10

    sub-int/2addr p4, p2

    if-gtz p4, :cond_4

    goto :goto_1e

    .line 70
    :cond_4
    iget-object p1, p0, Lcom/etherealnymph/courseflow/DisplayOptions$$ExternalSyntheticLambda1;->f$0:Landroid/view/View;

    invoke-virtual {p1}, Landroid/view/View;->getLayoutParams()Landroid/view/ViewGroup$LayoutParams;

    move-result-object p2

    check-cast p2, Landroid/widget/FrameLayout$LayoutParams;

    .line 71
    iget p0, p0, Lcom/etherealnymph/courseflow/DisplayOptions$$ExternalSyntheticLambda1;->f$1:I

    invoke-static {p4, p0}, Ljava/lang/Math;->min(II)I

    move-result p0

    .line 72
    iget p3, p2, Landroid/widget/FrameLayout$LayoutParams;->width:I

    if-eq p3, p0, :cond_1e

    .line 73
    iput p0, p2, Landroid/widget/FrameLayout$LayoutParams;->width:I

    const/4 p0, 0x1

    .line 74
    iput p0, p2, Landroid/widget/FrameLayout$LayoutParams;->gravity:I

    .line 75
    invoke-virtual {p1, p2}, Landroid/view/View;->setLayoutParams(Landroid/view/ViewGroup$LayoutParams;)V

    :cond_1e
    :goto_1e
    return-void
.end method

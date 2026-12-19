.class final Lcom/etherealnymph/courseflow/Sheet$FooterLayout;
.super Landroid/widget/LinearLayout;
.source "SourceFile"


# virtual methods
.method public final addView(Landroid/view/View;)V
    .registers 5

    .line 257
    new-instance v0, Landroid/widget/LinearLayout$LayoutParams;

    const/4 v1, -0x1

    const/4 v2, -0x2

    invoke-direct {v0, v1, v2}, Landroid/widget/LinearLayout$LayoutParams;-><init>(II)V

    .line 259
    invoke-virtual {p0, p1, v0}, Landroid/view/ViewGroup;->addView(Landroid/view/View;Landroid/view/ViewGroup$LayoutParams;)V

    return-void
.end method

.class final Lcom/etherealnymph/courseflow/MainActivity$NavItem;
.super Ljava/lang/Object;
.source "SourceFile"


# instance fields
.field final holder:Landroid/widget/FrameLayout;

.field final icon:Landroid/widget/ImageView;

.field final index:I

.field final label:Landroid/widget/TextView;


# direct methods
.method constructor <init>(Landroid/widget/FrameLayout;Landroid/widget/ImageView;Landroid/widget/TextView;I)V
    .registers 5

    .line 925
    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    .line 927
    iput-object p1, p0, Lcom/etherealnymph/courseflow/MainActivity$NavItem;->holder:Landroid/widget/FrameLayout;

    .line 928
    iput-object p2, p0, Lcom/etherealnymph/courseflow/MainActivity$NavItem;->icon:Landroid/widget/ImageView;

    .line 929
    iput-object p3, p0, Lcom/etherealnymph/courseflow/MainActivity$NavItem;->label:Landroid/widget/TextView;

    .line 930
    iput p4, p0, Lcom/etherealnymph/courseflow/MainActivity$NavItem;->index:I

    return-void
.end method

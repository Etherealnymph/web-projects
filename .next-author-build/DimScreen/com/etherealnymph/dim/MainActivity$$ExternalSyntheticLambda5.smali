.class public final synthetic Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda5;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnApplyWindowInsetsListener;


# instance fields
.field public final synthetic f$0:I

.field public final synthetic f$1:I


# direct methods
.method public synthetic constructor <init>(II)V
    .registers 3

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput p1, p0, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda5;->f$0:I

    iput p2, p0, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda5;->f$1:I

    return-void
.end method


# virtual methods
.method public final onApplyWindowInsets(Landroid/view/View;Landroid/view/WindowInsets;)Landroid/view/WindowInsets;
    .registers 8

    sget v0, Lcom/etherealnymph/dim/MainActivity;->$r8$clinit:I

    .line 142
    sget v0, Landroid/os/Build$VERSION;->SDK_INT:I

    const/16 v1, 0x1e

    if-lt v0, v1, :cond_1e

    .line 144
    invoke-static {}, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticApiModelOutline0;->m()I

    move-result v0

    invoke-static {}, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticApiModelOutline0;->m$1()I

    move-result v1

    or-int/2addr v0, v1

    .line 143
    invoke-static {p2, v0}, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticApiModelOutline0;->m$1(Landroid/view/WindowInsets;I)Landroid/graphics/Insets;

    move-result-object v0

    .line 145
    iget v1, v0, Landroid/graphics/Insets;->top:I

    .line 146
    iget v2, v0, Landroid/graphics/Insets;->bottom:I

    .line 147
    iget v3, v0, Landroid/graphics/Insets;->left:I

    .line 148
    iget v0, v0, Landroid/graphics/Insets;->right:I

    goto :goto_2e

    .line 150
    :cond_1e
    invoke-virtual {p2}, Landroid/view/WindowInsets;->getSystemWindowInsetTop()I

    move-result v1

    .line 151
    invoke-virtual {p2}, Landroid/view/WindowInsets;->getSystemWindowInsetBottom()I

    move-result v2

    .line 152
    invoke-virtual {p2}, Landroid/view/WindowInsets;->getSystemWindowInsetLeft()I

    move-result v3

    .line 153
    invoke-virtual {p2}, Landroid/view/WindowInsets;->getSystemWindowInsetRight()I

    move-result v0

    :goto_2e
    iget v4, p0, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda5;->f$0:I

    add-int/2addr v4, v1

    iget p0, p0, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda5;->f$1:I

    add-int/2addr p0, v2

    .line 155
    invoke-virtual {p1, v3, v4, v0, p0}, Landroid/view/View;->setPadding(IIII)V

    return-object p2
.end method

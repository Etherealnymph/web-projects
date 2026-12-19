.class public final synthetic Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda6;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/util/function/Consumer;


# instance fields
.field public final synthetic f$0:Lcom/etherealnymph/dim/MainActivity;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/dim/MainActivity;)V
    .registers 2

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda6;->f$0:Lcom/etherealnymph/dim/MainActivity;

    return-void
.end method


# virtual methods
.method public final accept(Ljava/lang/Object;)V
    .registers 4

    check-cast p1, Ljava/lang/Integer;

    sget v0, Lcom/etherealnymph/dim/MainActivity;->$r8$clinit:I

    iget-object p0, p0, Lcom/etherealnymph/dim/MainActivity$$ExternalSyntheticLambda6;->f$0:Lcom/etherealnymph/dim/MainActivity;

    invoke-virtual {p0}, Ljava/lang/Object;->getClass()Ljava/lang/Class;

    .line 296
    invoke-virtual {p1}, Ljava/lang/Integer;->intValue()I

    move-result v0

    const/4 v1, 0x2

    if-ne v0, v1, :cond_14

    const p1, 0x7f070052

    goto :goto_22

    .line 298
    :cond_14
    invoke-virtual {p1}, Ljava/lang/Integer;->intValue()I

    move-result p1

    const/4 v0, 0x1

    if-ne p1, v0, :cond_1f

    const p1, 0x7f070053

    goto :goto_22

    :cond_1f
    const p1, 0x7f070054

    :goto_22
    const/4 v0, 0x0

    .line 304
    invoke-static {p0, p1, v0}, Landroid/widget/Toast;->makeText(Landroid/content/Context;II)Landroid/widget/Toast;

    move-result-object p0

    invoke-virtual {p0}, Landroid/widget/Toast;->show()V

    return-void
.end method

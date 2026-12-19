.class public final synthetic Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda14;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Ljava/lang/Object;


# direct methods
.method public synthetic constructor <init>(Ljava/lang/Object;I)V
    .registers 3

    .line 0
    iput p2, p0, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda14;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda14;->f$0:Ljava/lang/Object;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final run()V
    .registers 2

    iget v0, p0, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda14;->$r8$classId:I

    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda14;->f$0:Ljava/lang/Object;

    packed-switch v0, :pswitch_data_34

    goto :goto_20

    :pswitch_8
    check-cast p0, Lcom/etherealnymph/guanlan/MainActivity;

    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->$r8$lambda$r5PH989ESXKA62yBrSH6dQtZ2Q4(Lcom/etherealnymph/guanlan/MainActivity;)V

    return-void

    :pswitch_e
    check-cast p0, Lcom/etherealnymph/guanlan/MainActivity;

    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->$r8$lambda$sVv4aiQ5SVxnlidVAJOr99c1slo(Lcom/etherealnymph/guanlan/MainActivity;)V

    return-void

    :pswitch_14
    check-cast p0, Lcom/etherealnymph/guanlan/MainActivity;

    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->$r8$lambda$1qVQ5BLith3H2hoUQu0Mp0KXHuo(Lcom/etherealnymph/guanlan/MainActivity;)V

    return-void

    :pswitch_1a
    check-cast p0, Lcom/etherealnymph/guanlan/MainActivity;

    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->$r8$lambda$jcYlxn_TcXuYoEOl7N1Zn7LEAXU(Lcom/etherealnymph/guanlan/MainActivity;)V

    return-void

    :goto_20
    check-cast p0, Lcom/etherealnymph/guanlan/MainActivity$AppWebViewClient;

    .line 1513
    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity$AppWebViewClient;->this$0:Lcom/etherealnymph/guanlan/MainActivity;

    invoke-virtual {p0}, Landroid/app/Activity;->isFinishing()Z

    move-result v0

    if-nez v0, :cond_33

    invoke-static {p0}, Lcom/etherealnymph/guanlan/MainActivity;->-$$Nest$fgetdestroyed(Lcom/etherealnymph/guanlan/MainActivity;)Z

    move-result v0

    if-nez v0, :cond_33

    .line 1514
    invoke-virtual {p0}, Landroid/app/Activity;->recreate()V

    :cond_33
    return-void

    :pswitch_data_34
    .packed-switch 0x0
        :pswitch_1a
        :pswitch_14
        :pswitch_e
        :pswitch_8
    .end packed-switch
.end method

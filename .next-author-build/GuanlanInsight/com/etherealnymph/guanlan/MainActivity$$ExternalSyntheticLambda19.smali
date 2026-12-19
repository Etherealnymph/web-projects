.class public final synthetic Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda19;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/content/DialogInterface$OnCancelListener;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Ljava/lang/Object;


# direct methods
.method public synthetic constructor <init>(Ljava/lang/Object;I)V
    .registers 3

    .line 0
    iput p2, p0, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda19;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda19;->f$0:Ljava/lang/Object;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final onCancel(Landroid/content/DialogInterface;)V
    .registers 2

    iget p1, p0, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda19;->$r8$classId:I

    iget-object p0, p0, Lcom/etherealnymph/guanlan/MainActivity$$ExternalSyntheticLambda19;->f$0:Ljava/lang/Object;

    packed-switch p1, :pswitch_data_18

    goto :goto_10

    :pswitch_8
    check-cast p0, Lcom/etherealnymph/guanlan/MainActivity;

    sget p1, Lcom/etherealnymph/guanlan/MainActivity;->$r8$clinit:I

    .line 270
    invoke-virtual {p0}, Landroid/app/Activity;->finish()V

    return-void

    .line 0
    :goto_10
    check-cast p0, Landroid/webkit/JsPromptResult;

    sget p1, Lcom/etherealnymph/guanlan/MainActivity$AppChromeClient;->$r8$clinit:I

    .line 1644
    invoke-virtual {p0}, Landroid/webkit/JsResult;->cancel()V

    return-void

    :pswitch_data_18
    .packed-switch 0x0
        :pswitch_8
    .end packed-switch
.end method

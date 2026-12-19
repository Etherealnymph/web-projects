.class public final synthetic Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda4;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/media/MediaPlayer$OnCompletionListener;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Landroid/widget/TextView;

.field public final synthetic f$1:Ljava/lang/Object;


# direct methods
.method public synthetic constructor <init>(Landroid/widget/TextView;[Landroid/media/MediaPlayer;)V
    .registers 4

    const/4 v0, 0x0

    iput v0, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda4;->$r8$classId:I

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda4;->f$0:Landroid/widget/TextView;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda4;->f$1:Ljava/lang/Object;

    return-void
.end method

.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/RecordingsScreen;Landroid/widget/TextView;)V
    .registers 4

    const/4 v0, 0x1

    iput v0, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda4;->$r8$classId:I

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda4;->f$1:Ljava/lang/Object;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda4;->f$0:Landroid/widget/TextView;

    return-void
.end method


# virtual methods
.method public final onCompletion(Landroid/media/MediaPlayer;)V
    .registers 4

    iget v0, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda4;->$r8$classId:I

    iget-object v1, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda4;->f$0:Landroid/widget/TextView;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda4;->f$1:Ljava/lang/Object;

    packed-switch v0, :pswitch_data_20

    goto :goto_19

    :pswitch_a
    check-cast p0, [Landroid/media/MediaPlayer;

    const-string v0, "\u64ad\u653e"

    .line 99
    invoke-virtual {v1, v0}, Landroid/widget/TextView;->setText(Ljava/lang/CharSequence;)V

    .line 100
    invoke-virtual {p1}, Landroid/media/MediaPlayer;->release()V

    const/4 p1, 0x0

    const/4 v0, 0x0

    .line 101
    aput-object v0, p0, p1

    return-void

    .line 0
    :goto_19
    check-cast p0, Lcom/etherealnymph/courseflow/RecordingsScreen;

    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/RecordingsScreen;->$r8$lambda$NRae7FM1bnI0pCbm-yj--US7j2Y(Lcom/etherealnymph/courseflow/RecordingsScreen;Landroid/widget/TextView;)V

    return-void

    nop

    :pswitch_data_20
    .packed-switch 0x0
        :pswitch_a
    .end packed-switch
.end method

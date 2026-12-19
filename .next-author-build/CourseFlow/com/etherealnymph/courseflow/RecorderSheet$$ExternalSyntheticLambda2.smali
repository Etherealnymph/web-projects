.class public final synthetic Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda2;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/content/DialogInterface$OnDismissListener;


# instance fields
.field public final synthetic f$0:[Z

.field public final synthetic f$1:[Landroid/media/MediaRecorder;

.field public final synthetic f$2:[Landroid/media/MediaPlayer;


# direct methods
.method public synthetic constructor <init>([Z[Landroid/media/MediaRecorder;[Landroid/media/MediaPlayer;)V
    .registers 4

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda2;->f$0:[Z

    iput-object p2, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda2;->f$1:[Landroid/media/MediaRecorder;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda2;->f$2:[Landroid/media/MediaPlayer;

    return-void
.end method


# virtual methods
.method public final onDismiss(Landroid/content/DialogInterface;)V
    .registers 5

    iget-object p1, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda2;->f$1:[Landroid/media/MediaRecorder;

    .line 147
    iget-object v0, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda2;->f$0:[Z

    const/4 v1, 0x0

    aget-boolean v0, v0, v1

    const/4 v2, 0x0

    if-eqz v0, :cond_16

    .line 149
    :try_start_a
    aget-object v0, p1, v1

    invoke-virtual {v0}, Landroid/media/MediaRecorder;->stop()V
    :try_end_f
    .catch Ljava/lang/Exception; {:try_start_a .. :try_end_f} :catch_f

    .line 152
    :catch_f
    aget-object v0, p1, v1

    invoke-virtual {v0}, Landroid/media/MediaRecorder;->release()V

    .line 153
    aput-object v2, p1, v1

    .line 155
    :cond_16
    iget-object p0, p0, Lcom/etherealnymph/courseflow/RecorderSheet$$ExternalSyntheticLambda2;->f$2:[Landroid/media/MediaPlayer;

    aget-object p1, p0, v1

    if-eqz p1, :cond_21

    .line 156
    invoke-virtual {p1}, Landroid/media/MediaPlayer;->release()V

    .line 157
    aput-object v2, p0, v1

    :cond_21
    return-void
.end method

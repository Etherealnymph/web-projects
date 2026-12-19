.class final Lcom/etherealnymph/courseflow/AlarmScreen$2;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnAttachStateChangeListener;


# instance fields
.field public final synthetic $r8$classId:I

.field final synthetic val$handler:Landroid/os/Handler;

.field final synthetic val$tick:Ljava/lang/Object;


# direct methods
.method public synthetic constructor <init>(Landroid/os/Handler;Ljava/lang/Object;I)V
    .registers 4

    .line 0
    iput p3, p0, Lcom/etherealnymph/courseflow/AlarmScreen$2;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/AlarmScreen$2;->val$handler:Landroid/os/Handler;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/AlarmScreen$2;->val$tick:Ljava/lang/Object;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final onViewAttachedToWindow(Landroid/view/View;)V
    .registers 4

    iget p1, p0, Lcom/etherealnymph/courseflow/AlarmScreen$2;->$r8$classId:I

    iget-object v0, p0, Lcom/etherealnymph/courseflow/AlarmScreen$2;->val$handler:Landroid/os/Handler;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen$2;->val$tick:Ljava/lang/Object;

    packed-switch p1, :pswitch_data_1e

    goto :goto_10

    .line 148
    :pswitch_a
    check-cast p0, Ljava/lang/Runnable;

    invoke-virtual {v0, p0}, Landroid/os/Handler;->post(Ljava/lang/Runnable;)Z

    return-void

    .line 96
    :goto_10
    check-cast p0, [Ljava/lang/Runnable;

    const/4 p1, 0x0

    aget-object v1, p0, p1

    invoke-virtual {v0, v1}, Landroid/os/Handler;->removeCallbacks(Ljava/lang/Runnable;)V

    .line 97
    aget-object p0, p0, p1

    invoke-virtual {v0, p0}, Landroid/os/Handler;->post(Ljava/lang/Runnable;)Z

    return-void

    :pswitch_data_1e
    .packed-switch 0x0
        :pswitch_a
    .end packed-switch
.end method

.method public final onViewDetachedFromWindow(Landroid/view/View;)V
    .registers 3

    iget p1, p0, Lcom/etherealnymph/courseflow/AlarmScreen$2;->$r8$classId:I

    iget-object v0, p0, Lcom/etherealnymph/courseflow/AlarmScreen$2;->val$handler:Landroid/os/Handler;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen$2;->val$tick:Ljava/lang/Object;

    packed-switch p1, :pswitch_data_1a

    goto :goto_10

    .line 153
    :pswitch_a
    check-cast p0, Ljava/lang/Runnable;

    invoke-virtual {v0, p0}, Landroid/os/Handler;->removeCallbacks(Ljava/lang/Runnable;)V

    return-void

    .line 102
    :goto_10
    check-cast p0, [Ljava/lang/Runnable;

    const/4 p1, 0x0

    aget-object p0, p0, p1

    invoke-virtual {v0, p0}, Landroid/os/Handler;->removeCallbacks(Ljava/lang/Runnable;)V

    return-void

    nop

    :pswitch_data_1a
    .packed-switch 0x0
        :pswitch_a
    .end packed-switch
.end method

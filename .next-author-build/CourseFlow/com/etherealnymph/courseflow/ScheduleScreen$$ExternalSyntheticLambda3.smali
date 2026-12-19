.class public final synthetic Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda3;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Ljava/lang/Runnable;


# direct methods
.method public synthetic constructor <init>(Ljava/lang/Runnable;I)V
    .registers 3

    .line 0
    iput p2, p0, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda3;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda3;->f$0:Ljava/lang/Runnable;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 2

    iget p1, p0, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda3;->$r8$classId:I

    iget-object p0, p0, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda3;->f$0:Ljava/lang/Runnable;

    packed-switch p1, :pswitch_data_14

    goto :goto_10

    .line 266
    :pswitch_8
    invoke-interface {p0}, Ljava/lang/Runnable;->run()V

    return-void

    .line 330
    :pswitch_c
    invoke-interface {p0}, Ljava/lang/Runnable;->run()V

    return-void

    .line 339
    :goto_10
    invoke-interface {p0}, Ljava/lang/Runnable;->run()V

    return-void

    :pswitch_data_14
    .packed-switch 0x0
        :pswitch_c
        :pswitch_8
    .end packed-switch
.end method

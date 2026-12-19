.class public final synthetic Lcom/etherealnymph/courseflow/AlarmActivity$$ExternalSyntheticLambda0;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Ljava/lang/Object;


# direct methods
.method public synthetic constructor <init>(ILjava/lang/Object;)V
    .registers 3

    .line 0
    iput p1, p0, Lcom/etherealnymph/courseflow/AlarmActivity$$ExternalSyntheticLambda0;->$r8$classId:I

    iput-object p2, p0, Lcom/etherealnymph/courseflow/AlarmActivity$$ExternalSyntheticLambda0;->f$0:Ljava/lang/Object;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 2

    iget p1, p0, Lcom/etherealnymph/courseflow/AlarmActivity$$ExternalSyntheticLambda0;->$r8$classId:I

    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmActivity$$ExternalSyntheticLambda0;->f$0:Ljava/lang/Object;

    packed-switch p1, :pswitch_data_1a

    goto :goto_14

    :pswitch_8
    check-cast p0, Lcom/etherealnymph/courseflow/RecordingsScreen;

    invoke-static {p0}, Lcom/etherealnymph/courseflow/RecordingsScreen;->$r8$lambda$DYZKleRQ755i52HQ3kNh8WeWZig(Lcom/etherealnymph/courseflow/RecordingsScreen;)V

    return-void

    :pswitch_e
    check-cast p0, Lcom/etherealnymph/courseflow/AlarmActivity;

    invoke-static {p0}, Lcom/etherealnymph/courseflow/AlarmActivity;->$r8$lambda$vbv6f1kAFEH-zTMutYp7K3rXmu0(Lcom/etherealnymph/courseflow/AlarmActivity;)V

    return-void

    :goto_14
    check-cast p0, Lcom/etherealnymph/courseflow/AlarmScreen;

    invoke-static {p0}, Lcom/etherealnymph/courseflow/AlarmScreen;->$r8$lambda$k5MpzSTKB5uzqOe5g2vwS27yMSE(Lcom/etherealnymph/courseflow/AlarmScreen;)V

    return-void

    :pswitch_data_1a
    .packed-switch 0x0
        :pswitch_e
        :pswitch_8
    .end packed-switch
.end method

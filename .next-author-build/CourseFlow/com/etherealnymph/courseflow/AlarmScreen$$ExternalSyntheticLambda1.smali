.class public final synthetic Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda1;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Lcom/etherealnymph/courseflow/AlarmScreen;

.field public final synthetic f$1:Lcom/etherealnymph/courseflow/Store$Alarm;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/AlarmScreen;Lcom/etherealnymph/courseflow/Store$Alarm;I)V
    .registers 4

    .line 0
    iput p3, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda1;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda1;->f$0:Lcom/etherealnymph/courseflow/AlarmScreen;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda1;->f$1:Lcom/etherealnymph/courseflow/Store$Alarm;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 3

    iget p1, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda1;->$r8$classId:I

    iget-object v0, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda1;->f$1:Lcom/etherealnymph/courseflow/Store$Alarm;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda1;->f$0:Lcom/etherealnymph/courseflow/AlarmScreen;

    packed-switch p1, :pswitch_data_12

    goto :goto_e

    :pswitch_a
    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/AlarmScreen;->$r8$lambda$tlq3OJpZX9LJaU5g8GYXqJ6dKS4(Lcom/etherealnymph/courseflow/AlarmScreen;Lcom/etherealnymph/courseflow/Store$Alarm;)V

    return-void

    :goto_e
    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/AlarmScreen;->$r8$lambda$M9ywpqmp5bPgrOVnM4edRreJzOs(Lcom/etherealnymph/courseflow/AlarmScreen;Lcom/etherealnymph/courseflow/Store$Alarm;)V

    return-void

    :pswitch_data_12
    .packed-switch 0x0
        :pswitch_a
    .end packed-switch
.end method

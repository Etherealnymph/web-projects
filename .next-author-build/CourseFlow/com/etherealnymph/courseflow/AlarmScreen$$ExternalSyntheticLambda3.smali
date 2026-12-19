.class public final synthetic Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda3;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Lcom/etherealnymph/courseflow/AlarmScreen;

.field public final synthetic f$1:Lcom/etherealnymph/courseflow/Store$Alarm;

.field public final synthetic f$2:Landroid/widget/TextView;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/AlarmScreen;Lcom/etherealnymph/courseflow/Store$Alarm;Landroid/widget/TextView;I)V
    .registers 5

    .line 0
    iput p4, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda3;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda3;->f$0:Lcom/etherealnymph/courseflow/AlarmScreen;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda3;->f$1:Lcom/etherealnymph/courseflow/Store$Alarm;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda3;->f$2:Landroid/widget/TextView;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 4

    iget p1, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda3;->$r8$classId:I

    iget-object v0, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda3;->f$0:Lcom/etherealnymph/courseflow/AlarmScreen;

    iget-object v1, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda3;->f$2:Landroid/widget/TextView;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda3;->f$1:Lcom/etherealnymph/courseflow/Store$Alarm;

    packed-switch p1, :pswitch_data_24

    goto :goto_20

    :pswitch_c
    invoke-static {v0, p0, v1}, Lcom/etherealnymph/courseflow/AlarmScreen;->$r8$lambda$QQCZJtbyddeV1FXc4E8UoqzLSCI(Lcom/etherealnymph/courseflow/AlarmScreen;Lcom/etherealnymph/courseflow/Store$Alarm;Landroid/widget/TextView;)V

    return-void

    :pswitch_10
    invoke-static {v0, p0, v1}, Lcom/etherealnymph/courseflow/AlarmScreen;->$r8$lambda$J86KbNHO2FGcUtp0xmIH475ISYw(Lcom/etherealnymph/courseflow/AlarmScreen;Lcom/etherealnymph/courseflow/Store$Alarm;Landroid/widget/TextView;)V

    return-void

    :pswitch_14
    invoke-static {v0, p0, v1}, Lcom/etherealnymph/courseflow/AlarmScreen;->$r8$lambda$gTnjjRKkWE_wOBFBZ6RzBHi792Y(Lcom/etherealnymph/courseflow/AlarmScreen;Lcom/etherealnymph/courseflow/Store$Alarm;Landroid/widget/TextView;)V

    return-void

    :pswitch_18
    invoke-static {v0, p0, v1}, Lcom/etherealnymph/courseflow/AlarmScreen;->$r8$lambda$MbKFkp7R4fvHnJxlaj2nLONiXrI(Lcom/etherealnymph/courseflow/AlarmScreen;Lcom/etherealnymph/courseflow/Store$Alarm;Landroid/widget/TextView;)V

    return-void

    :pswitch_1c
    invoke-static {v0, p0, v1}, Lcom/etherealnymph/courseflow/AlarmScreen;->$r8$lambda$x-24n_NAovzyrxY-0DnGnWO7tYQ(Lcom/etherealnymph/courseflow/AlarmScreen;Lcom/etherealnymph/courseflow/Store$Alarm;Landroid/widget/TextView;)V

    return-void

    :goto_20
    invoke-static {v0, p0, v1}, Lcom/etherealnymph/courseflow/AlarmScreen;->$r8$lambda$clOzzkapTzX7jVN3pC36CFnGqSA(Lcom/etherealnymph/courseflow/AlarmScreen;Lcom/etherealnymph/courseflow/Store$Alarm;Landroid/widget/TextView;)V

    return-void

    :pswitch_data_24
    .packed-switch 0x0
        :pswitch_1c
        :pswitch_18
        :pswitch_14
        :pswitch_10
        :pswitch_c
    .end packed-switch
.end method

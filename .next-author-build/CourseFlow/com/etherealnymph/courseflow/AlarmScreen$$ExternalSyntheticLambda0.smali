.class public final synthetic Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda0;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Lcom/etherealnymph/courseflow/AlarmScreen;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/AlarmScreen;I)V
    .registers 3

    .line 0
    iput p2, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda0;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda0;->f$0:Lcom/etherealnymph/courseflow/AlarmScreen;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 2

    iget p1, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda0;->$r8$classId:I

    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda0;->f$0:Lcom/etherealnymph/courseflow/AlarmScreen;

    packed-switch p1, :pswitch_data_18

    goto :goto_14

    :pswitch_8
    invoke-static {p0}, Lcom/etherealnymph/courseflow/AlarmScreen;->$r8$lambda$oO_ztKm-RxTSCvTYTVg_VUc1ECI(Lcom/etherealnymph/courseflow/AlarmScreen;)V

    return-void

    :pswitch_c
    invoke-static {p0}, Lcom/etherealnymph/courseflow/AlarmScreen;->$r8$lambda$aQ3Q4mHj2jE3PLqz_teaZiWoTNI(Lcom/etherealnymph/courseflow/AlarmScreen;)V

    return-void

    :pswitch_10
    invoke-static {p0}, Lcom/etherealnymph/courseflow/AlarmScreen;->$r8$lambda$Jaf0TJ6Gl7PgBYXiTVfLYWFDsG8(Lcom/etherealnymph/courseflow/AlarmScreen;)V

    return-void

    :goto_14
    invoke-static {p0}, Lcom/etherealnymph/courseflow/AlarmScreen;->$r8$lambda$csmp4ErOn16bnw8E_mmhadk3vjg(Lcom/etherealnymph/courseflow/AlarmScreen;)V

    return-void

    :pswitch_data_18
    .packed-switch 0x0
        :pswitch_10
        :pswitch_c
        :pswitch_8
    .end packed-switch
.end method

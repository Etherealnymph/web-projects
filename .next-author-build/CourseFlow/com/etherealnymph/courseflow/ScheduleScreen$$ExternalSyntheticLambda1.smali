.class public final synthetic Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda1;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Lcom/etherealnymph/courseflow/ScheduleScreen;

.field public final synthetic f$1:Lcom/etherealnymph/courseflow/Sheet;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/ScheduleScreen;Lcom/etherealnymph/courseflow/Sheet;I)V
    .registers 4

    .line 0
    iput p3, p0, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda1;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda1;->f$0:Lcom/etherealnymph/courseflow/ScheduleScreen;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda1;->f$1:Lcom/etherealnymph/courseflow/Sheet;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final run()V
    .registers 3

    iget v0, p0, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda1;->$r8$classId:I

    iget-object v1, p0, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda1;->f$1:Lcom/etherealnymph/courseflow/Sheet;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/ScheduleScreen$$ExternalSyntheticLambda1;->f$0:Lcom/etherealnymph/courseflow/ScheduleScreen;

    packed-switch v0, :pswitch_data_26

    goto :goto_22

    :pswitch_a
    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/ScheduleScreen;->$r8$lambda$iQFwGpbyrRa5vooMmvJCJ1-f6hI(Lcom/etherealnymph/courseflow/ScheduleScreen;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    :pswitch_e
    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/ScheduleScreen;->$r8$lambda$HE9SzFiiH5I9Nc-q7vCUdDlMmvY(Lcom/etherealnymph/courseflow/ScheduleScreen;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    :pswitch_12
    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/ScheduleScreen;->$r8$lambda$atc8oohSItKf-GZAYbAEopkTB40(Lcom/etherealnymph/courseflow/ScheduleScreen;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    :pswitch_16
    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/ScheduleScreen;->$r8$lambda$gXa2eIdsJiuU2fCiojMxpiWhsqk(Lcom/etherealnymph/courseflow/ScheduleScreen;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    :pswitch_1a
    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/ScheduleScreen;->$r8$lambda$BENqrtS185gRgT71Y0hOdWz03LU(Lcom/etherealnymph/courseflow/ScheduleScreen;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    :pswitch_1e
    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/ScheduleScreen;->$r8$lambda$2SjMBK95cVtHIxMK--EPTjcoG9U(Lcom/etherealnymph/courseflow/ScheduleScreen;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    :goto_22
    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/ScheduleScreen;->$r8$lambda$238ZA9KeQTWZMKDip6m3V0dUCdc(Lcom/etherealnymph/courseflow/ScheduleScreen;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    :pswitch_data_26
    .packed-switch 0x0
        :pswitch_1e
        :pswitch_1a
        :pswitch_16
        :pswitch_12
        :pswitch_e
        :pswitch_a
    .end packed-switch
.end method

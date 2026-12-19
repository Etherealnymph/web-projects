.class public final synthetic Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda2;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Ljava/lang/Object;


# direct methods
.method public synthetic constructor <init>(ILjava/lang/Object;)V
    .registers 3

    .line 0
    iput p1, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda2;->$r8$classId:I

    iput-object p2, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda2;->f$0:Ljava/lang/Object;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final run()V
    .registers 2

    iget v0, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda2;->$r8$classId:I

    iget-object p0, p0, Lcom/etherealnymph/courseflow/AlarmScreen$$ExternalSyntheticLambda2;->f$0:Ljava/lang/Object;

    packed-switch v0, :pswitch_data_24

    goto :goto_1d

    :pswitch_8
    check-cast p0, [Ljava/lang/Runnable;

    const/4 v0, 0x0

    .line 136
    aget-object p0, p0, v0

    invoke-interface {p0}, Ljava/lang/Runnable;->run()V

    return-void

    .line 0
    :pswitch_11
    check-cast p0, Lcom/etherealnymph/courseflow/AlarmRingService;

    invoke-static {p0}, Lcom/etherealnymph/courseflow/AlarmRingService;->$r8$lambda$UNKrR2xPHEeiYf6_XGF5oktPfms(Lcom/etherealnymph/courseflow/AlarmRingService;)V

    return-void

    :pswitch_17
    check-cast p0, Lcom/etherealnymph/courseflow/AlarmScreen;

    invoke-static {p0}, Lcom/etherealnymph/courseflow/AlarmScreen;->$r8$lambda$KEY7PwaInitKlTneFPJ_8JMOwc4(Lcom/etherealnymph/courseflow/AlarmScreen;)V

    return-void

    :goto_1d
    check-cast p0, Lcom/etherealnymph/courseflow/TodosScreen;

    invoke-static {p0}, Lcom/etherealnymph/courseflow/TodosScreen;->$r8$lambda$_HyfTE2apdhlLlI98W5AgvVB9Vk(Lcom/etherealnymph/courseflow/TodosScreen;)V

    return-void

    nop

    :pswitch_data_24
    .packed-switch 0x0
        :pswitch_17
        :pswitch_11
        :pswitch_8
    .end packed-switch
.end method

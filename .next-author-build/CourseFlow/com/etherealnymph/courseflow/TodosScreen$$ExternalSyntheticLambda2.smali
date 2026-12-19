.class public final synthetic Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda2;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Lcom/etherealnymph/courseflow/TodosScreen;

.field public final synthetic f$1:Lcom/etherealnymph/courseflow/Sheet;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Sheet;I)V
    .registers 4

    .line 0
    iput p3, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda2;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda2;->f$0:Lcom/etherealnymph/courseflow/TodosScreen;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda2;->f$1:Lcom/etherealnymph/courseflow/Sheet;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final run()V
    .registers 3

    iget v0, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda2;->$r8$classId:I

    iget-object v1, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda2;->f$1:Lcom/etherealnymph/courseflow/Sheet;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda2;->f$0:Lcom/etherealnymph/courseflow/TodosScreen;

    packed-switch v0, :pswitch_data_26

    goto :goto_22

    :pswitch_a
    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/TodosScreen;->$r8$lambda$z-zBguOaTaJQ0nXgEH5y_YBP1FQ(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    :pswitch_e
    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/TodosScreen;->$r8$lambda$cmzsZM1IVZsLtm6FuKoG2RGhITc(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    :pswitch_12
    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/TodosScreen;->$r8$lambda$uBgbBapwlDUEuba1ti-2XePekaA(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    :pswitch_16
    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/TodosScreen;->$r8$lambda$FBH7b4ucnV-rU7nMiHjw05BWEQs(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    :pswitch_1a
    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/TodosScreen;->$r8$lambda$yii48Dp7DxGMoOb_05xlp6cz11o(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    :pswitch_1e
    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/TodosScreen;->$r8$lambda$6XyyAHJoa83LC3_xsp5jblwYs2M(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void

    :goto_22
    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/TodosScreen;->$r8$lambda$MBPFGBnuofsWsYdwjNB_ErL3Xjs(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Sheet;)V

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

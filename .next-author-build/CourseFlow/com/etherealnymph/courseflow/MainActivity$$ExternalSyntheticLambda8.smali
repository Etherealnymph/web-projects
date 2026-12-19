.class public final synthetic Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda8;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Ljava/lang/Runnable;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Landroid/view/KeyEvent$Callback;

.field public final synthetic f$1:Ljava/lang/Object;


# direct methods
.method public synthetic constructor <init>(Landroid/view/KeyEvent$Callback;Ljava/lang/Object;I)V
    .registers 4

    .line 0
    iput p3, p0, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda8;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda8;->f$0:Landroid/view/KeyEvent$Callback;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda8;->f$1:Ljava/lang/Object;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final run()V
    .registers 3

    iget v0, p0, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda8;->$r8$classId:I

    iget-object v1, p0, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda8;->f$1:Ljava/lang/Object;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/MainActivity$$ExternalSyntheticLambda8;->f$0:Landroid/view/KeyEvent$Callback;

    packed-switch v0, :pswitch_data_2a

    goto :goto_22

    :pswitch_a
    check-cast p0, Lcom/etherealnymph/courseflow/MainActivity;

    check-cast v1, Lcom/etherealnymph/courseflow/Store$Vault;

    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/MainActivity;->$r8$lambda$KFR9-Sl-vIiDxg9WuqMV0XN7Rvg(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Store$Vault;)V

    return-void

    :pswitch_12
    check-cast p0, Lcom/etherealnymph/courseflow/MainActivity;

    check-cast v1, Ljava/util/ArrayList;

    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/MainActivity;->$r8$lambda$YzNG9fgXqaR9jutbX_JCZeD9SIM(Lcom/etherealnymph/courseflow/MainActivity;Ljava/util/ArrayList;)V

    return-void

    :pswitch_1a
    check-cast p0, Lcom/etherealnymph/courseflow/MainActivity;

    check-cast v1, Lcom/etherealnymph/courseflow/Store$Vault;

    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/MainActivity;->$r8$lambda$fuS_eRII1W0OSbmbLnuj9tEZ8rw(Lcom/etherealnymph/courseflow/MainActivity;Lcom/etherealnymph/courseflow/Store$Vault;)V

    return-void

    :goto_22
    check-cast p0, Lcom/etherealnymph/courseflow/RecordingsScreen;

    check-cast v1, Lcom/etherealnymph/courseflow/Store$Recording;

    invoke-static {p0, v1}, Lcom/etherealnymph/courseflow/RecordingsScreen;->$r8$lambda$vEU0i_zj28oJeHhOzx6tXBPjiuQ(Lcom/etherealnymph/courseflow/RecordingsScreen;Lcom/etherealnymph/courseflow/Store$Recording;)V

    return-void

    :pswitch_data_2a
    .packed-switch 0x0
        :pswitch_1a
        :pswitch_12
        :pswitch_a
    .end packed-switch
.end method

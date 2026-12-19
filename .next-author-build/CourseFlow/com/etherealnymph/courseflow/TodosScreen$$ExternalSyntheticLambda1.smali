.class public final synthetic Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda1;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Lcom/etherealnymph/courseflow/TodosScreen;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/TodosScreen;I)V
    .registers 3

    .line 0
    iput p2, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda1;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda1;->f$0:Lcom/etherealnymph/courseflow/TodosScreen;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 2

    iget p1, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda1;->$r8$classId:I

    iget-object p0, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda1;->f$0:Lcom/etherealnymph/courseflow/TodosScreen;

    packed-switch p1, :pswitch_data_18

    goto :goto_14

    :pswitch_8
    invoke-static {p0}, Lcom/etherealnymph/courseflow/TodosScreen;->$r8$lambda$59ByZlw2ybsM2Cldg08gZIn_n8g(Lcom/etherealnymph/courseflow/TodosScreen;)V

    return-void

    :pswitch_c
    invoke-static {p0}, Lcom/etherealnymph/courseflow/TodosScreen;->$r8$lambda$hhCzY9y1QzMUbO2c2n_73MjPMqQ(Lcom/etherealnymph/courseflow/TodosScreen;)V

    return-void

    :pswitch_10
    invoke-static {p0}, Lcom/etherealnymph/courseflow/TodosScreen;->$r8$lambda$CJfaOtBOjqDHW7Bp3lBQTlnNdjk(Lcom/etherealnymph/courseflow/TodosScreen;)V

    return-void

    :goto_14
    invoke-static {p0}, Lcom/etherealnymph/courseflow/TodosScreen;->$r8$lambda$y415aJbI8rb5nnJ5hDchkCp5bb8(Lcom/etherealnymph/courseflow/TodosScreen;)V

    return-void

    :pswitch_data_18
    .packed-switch 0x0
        :pswitch_10
        :pswitch_c
        :pswitch_8
    .end packed-switch
.end method

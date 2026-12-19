.class public final synthetic Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda5;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnFocusChangeListener;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Ljava/lang/Runnable;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda4;I)V
    .registers 3

    .line 0
    iput p2, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda5;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda5;->f$0:Ljava/lang/Runnable;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final onFocusChange(Landroid/view/View;Z)V
    .registers 3

    iget p1, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda5;->$r8$classId:I

    iget-object p0, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda5;->f$0:Ljava/lang/Runnable;

    packed-switch p1, :pswitch_data_14

    goto :goto_e

    :pswitch_8
    if-nez p2, :cond_d

    .line 418
    invoke-interface {p0}, Ljava/lang/Runnable;->run()V

    :cond_d
    return-void

    :goto_e
    if-nez p2, :cond_13

    .line 421
    invoke-interface {p0}, Ljava/lang/Runnable;->run()V

    :cond_13
    return-void

    :pswitch_data_14
    .packed-switch 0x0
        :pswitch_8
    .end packed-switch
.end method

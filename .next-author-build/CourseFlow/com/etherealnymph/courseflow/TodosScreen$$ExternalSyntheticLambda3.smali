.class public final synthetic Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda3;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Lcom/etherealnymph/courseflow/TodosScreen;

.field public final synthetic f$1:Lcom/etherealnymph/courseflow/Store$Todo;

.field public final synthetic f$2:Landroid/widget/TextView;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Store$Todo;Landroid/widget/TextView;I)V
    .registers 5

    .line 0
    iput p4, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda3;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda3;->f$0:Lcom/etherealnymph/courseflow/TodosScreen;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda3;->f$1:Lcom/etherealnymph/courseflow/Store$Todo;

    iput-object p3, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda3;->f$2:Landroid/widget/TextView;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 4

    iget p1, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda3;->$r8$classId:I

    iget-object v0, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda3;->f$0:Lcom/etherealnymph/courseflow/TodosScreen;

    iget-object v1, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda3;->f$2:Landroid/widget/TextView;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda3;->f$1:Lcom/etherealnymph/courseflow/Store$Todo;

    packed-switch p1, :pswitch_data_14

    goto :goto_10

    :pswitch_c
    invoke-static {v0, p0, v1}, Lcom/etherealnymph/courseflow/TodosScreen;->$r8$lambda$Yb9NFfJz3CE7e8vAMu_xW1deJOg(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Store$Todo;Landroid/widget/TextView;)V

    return-void

    :goto_10
    invoke-static {v0, p0, v1}, Lcom/etherealnymph/courseflow/TodosScreen;->$r8$lambda$o6jY-vMpAZuyJVYCDGl2QEkSdgw(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Store$Todo;Landroid/widget/TextView;)V

    return-void

    :pswitch_data_14
    .packed-switch 0x0
        :pswitch_c
    .end packed-switch
.end method

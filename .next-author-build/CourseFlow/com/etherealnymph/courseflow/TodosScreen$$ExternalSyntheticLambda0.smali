.class public final synthetic Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda0;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Ljava/lang/Object;

.field public final synthetic f$1:I


# direct methods
.method public synthetic constructor <init>(Ljava/lang/Object;II)V
    .registers 4

    .line 0
    iput p3, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda0;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda0;->f$0:Ljava/lang/Object;

    iput p2, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda0;->f$1:I

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 3

    iget p1, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda0;->$r8$classId:I

    iget v0, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda0;->f$1:I

    iget-object p0, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda0;->f$0:Ljava/lang/Object;

    packed-switch p1, :pswitch_data_1a

    goto :goto_10

    :pswitch_a
    check-cast p0, Lcom/etherealnymph/courseflow/TodosScreen;

    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/TodosScreen;->$r8$lambda$QF4cD8kS-hjkInuBWu8O1iZvds0(Lcom/etherealnymph/courseflow/TodosScreen;I)V

    return-void

    :goto_10
    check-cast p0, Lcom/etherealnymph/courseflow/MainActivity;

    sget p1, Lcom/etherealnymph/courseflow/MainActivity;->$r8$clinit:I

    const/4 p1, 0x1

    .line 305
    invoke-virtual {p0, v0, p1}, Lcom/etherealnymph/courseflow/MainActivity;->showTab(IZ)V

    return-void

    nop

    :pswitch_data_1a
    .packed-switch 0x0
        :pswitch_a
    .end packed-switch
.end method

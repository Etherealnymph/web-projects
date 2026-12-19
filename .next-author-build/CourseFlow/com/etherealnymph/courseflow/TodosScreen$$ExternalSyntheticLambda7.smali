.class public final synthetic Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda7;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic $r8$classId:I

.field public final synthetic f$0:Lcom/etherealnymph/courseflow/TodosScreen;

.field public final synthetic f$1:Lcom/etherealnymph/courseflow/Store$Todo;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Store$Todo;I)V
    .registers 4

    .line 0
    iput p3, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda7;->$r8$classId:I

    iput-object p1, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda7;->f$0:Lcom/etherealnymph/courseflow/TodosScreen;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda7;->f$1:Lcom/etherealnymph/courseflow/Store$Todo;

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 3

    iget p1, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda7;->$r8$classId:I

    iget-object v0, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda7;->f$1:Lcom/etherealnymph/courseflow/Store$Todo;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/TodosScreen$$ExternalSyntheticLambda7;->f$0:Lcom/etherealnymph/courseflow/TodosScreen;

    packed-switch p1, :pswitch_data_12

    goto :goto_e

    :pswitch_a
    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/TodosScreen;->$r8$lambda$XOXie8DyO4pmZEocypFXFg6rJVg(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Store$Todo;)V

    return-void

    :goto_e
    invoke-static {p0, v0}, Lcom/etherealnymph/courseflow/TodosScreen;->$r8$lambda$928eu1Z4bgAUstdhL-7pvSYK1kI(Lcom/etherealnymph/courseflow/TodosScreen;Lcom/etherealnymph/courseflow/Store$Todo;)V

    return-void

    :pswitch_data_12
    .packed-switch 0x0
        :pswitch_a
    .end packed-switch
.end method

.class public final synthetic Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda5;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic f$0:Lcom/etherealnymph/courseflow/RichEditorHelper;

.field public final synthetic f$1:F

.field public final synthetic f$2:Lcom/etherealnymph/courseflow/Sheet;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/RichEditorHelper;FLcom/etherealnymph/courseflow/Sheet;)V
    .registers 4

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda5;->f$0:Lcom/etherealnymph/courseflow/RichEditorHelper;

    iput p2, p0, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda5;->f$1:F

    iput-object p3, p0, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda5;->f$2:Lcom/etherealnymph/courseflow/Sheet;

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 3

    iget-object p1, p0, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda5;->f$2:Lcom/etherealnymph/courseflow/Sheet;

    iget-object v0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda5;->f$0:Lcom/etherealnymph/courseflow/RichEditorHelper;

    iget p0, p0, Lcom/etherealnymph/courseflow/RichEditorHelper$$ExternalSyntheticLambda5;->f$1:F

    invoke-static {v0, p0, p1}, Lcom/etherealnymph/courseflow/RichEditorHelper;->$r8$lambda$kKHWP1Hr_CGiDGYoUVb5nflX9e4(Lcom/etherealnymph/courseflow/RichEditorHelper;FLcom/etherealnymph/courseflow/Sheet;)V

    return-void
.end method

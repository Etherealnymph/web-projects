.class public final synthetic Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda7;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/view/View$OnClickListener;


# instance fields
.field public final synthetic f$0:[I

.field public final synthetic f$1:I

.field public final synthetic f$2:[Ljava/lang/Runnable;


# direct methods
.method public synthetic constructor <init>([II[Ljava/lang/Runnable;)V
    .registers 4

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda7;->f$0:[I

    iput p2, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda7;->f$1:I

    iput-object p3, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda7;->f$2:[Ljava/lang/Runnable;

    return-void
.end method


# virtual methods
.method public final onClick(Landroid/view/View;)V
    .registers 4

    .line 341
    iget-object p1, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda7;->f$0:[I

    const/4 v0, 0x0

    iget v1, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda7;->f$1:I

    aput v1, p1, v0

    .line 342
    iget-object p0, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda7;->f$2:[Ljava/lang/Runnable;

    aget-object p0, p0, v0

    invoke-interface {p0}, Ljava/lang/Runnable;->run()V

    return-void
.end method

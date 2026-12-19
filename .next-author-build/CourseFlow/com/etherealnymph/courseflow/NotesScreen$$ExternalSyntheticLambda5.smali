.class public final synthetic Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda5;
.super Ljava/lang/Object;
.source "SourceFile"

# interfaces
.implements Landroid/content/DialogInterface$OnDismissListener;


# instance fields
.field public final synthetic f$0:Lcom/etherealnymph/courseflow/NotesScreen;

.field public final synthetic f$1:Lcom/etherealnymph/courseflow/Sheet;


# direct methods
.method public synthetic constructor <init>(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/Sheet;)V
    .registers 3

    invoke-direct {p0}, Ljava/lang/Object;-><init>()V

    iput-object p1, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda5;->f$0:Lcom/etherealnymph/courseflow/NotesScreen;

    iput-object p2, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda5;->f$1:Lcom/etherealnymph/courseflow/Sheet;

    return-void
.end method


# virtual methods
.method public final onDismiss(Landroid/content/DialogInterface;)V
    .registers 2

    iget-object p1, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda5;->f$0:Lcom/etherealnymph/courseflow/NotesScreen;

    iget-object p0, p0, Lcom/etherealnymph/courseflow/NotesScreen$$ExternalSyntheticLambda5;->f$1:Lcom/etherealnymph/courseflow/Sheet;

    invoke-static {p1, p0}, Lcom/etherealnymph/courseflow/NotesScreen;->$r8$lambda$fvbjD-so-zgZqbj_YqNNoOEoa7U(Lcom/etherealnymph/courseflow/NotesScreen;Lcom/etherealnymph/courseflow/Sheet;)V

    return-void
.end method
